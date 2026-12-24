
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

module.exports = {
    getMyProfile
};
