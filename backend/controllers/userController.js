
const mongoose = require("mongoose");
const User = require("../models/User");

const getMyProfile = async (req, res) => {
    try {
        return res.status(200).json({
            success: true,
            message: "Profile retrieved successfully",
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                phone: req.user.phone,
                role: req.user.role,
                profileImage: req.user.profileImage,
                isEmailVerified: req.user.isEmailVerified,
                isActive: req.user.isActive,
                createdAt: req.user.createdAt
            }
        });
    } catch (error) {
        console.error("Get Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve profile"
        });
    }
};

const updateMyProfile = async (req, res) => {
    try {
        const { name, email, phone } = req.body;

        if (
            name === undefined &&
            email === undefined &&
            phone === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one field to update."
            });
        }

        const updateData = {};

        if (name !== undefined) {
            if (
                typeof name !== "string" ||
                !name.trim() ||
                name.trim().length > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Name must contain 1 to 100 characters."
                });
            }

            updateData.name = name.trim();
        }

        if (email !== undefined) {
            if (typeof email !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid email address."
                });
            }

            const normalizedEmail = email.trim().toLowerCase();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (
                normalizedEmail.length > 254 ||
                !emailRegex.test(normalizedEmail)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid email address."
                });
            }

            const existingUser = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: req.user._id }
            });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "This email address is already in use."
                });
            }

            if (normalizedEmail !== req.user.email) {
                updateData.email = normalizedEmail;
                updateData.isEmailVerified = false;
            }
        }

        if (phone !== undefined) {
            if (
                typeof phone !== "string" ||
                phone.trim().length > 20
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Phone number must not exceed 20 characters."
                });
            }

            updateData.phone = phone.trim();
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                profileImage: user.profileImage,
                isEmailVerified: user.isEmailVerified,
                isActive: user.isActive,
                createdAt: user.createdAt
            }
        });
    } catch (error) {
        console.error("Update Profile Error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This email address is already in use."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update profile."
        });
    }
};

const changeMyPassword = async (req, res) => {
    try {
        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Please provide all password fields."
            });
        }

        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            typeof confirmPassword !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid password values."
            });
        }

        if (
            currentPassword.length > 128 ||
            newPassword.length < 8 ||
            newPassword.length > 128 ||
            confirmPassword.length > 128
        ) {
            return res.status(400).json({
                success: false,
                message: "Passwords must contain between 8 and 128 characters."
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New password and confirm password do not match."
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from current password."
            });
        }

        if (!mongoose.isValidObjectId(req.user._id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID."
            });
        }

        const user = await User.findById(req.user._id).select("+password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const isPasswordCorrect = await user.comparePassword(currentPassword);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        user.password = newPassword;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password changed successfully."
        });
    } catch (error) {
        console.error("Change Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to change password."
        });
    }
};

module.exports = {
    getMyProfile,
    updateMyProfile,
    changeMyPassword
};
