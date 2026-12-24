
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

dotenv.config();

const createAdmin = async () => {
    try {
        const {
            ADMIN_NAME,
            ADMIN_EMAIL,
            ADMIN_PASSWORD
        } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error(
                "Please configure ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in your .env file"
            );
        }

        if (ADMIN_PASSWORD.length < 8) {
            throw new Error("Admin password must contain at least 8 characters");
        }

        await connectDB();

        const existingUser = await User.findOne({
            email: ADMIN_EMAIL.toLowerCase().trim()
        });

        if (existingUser) {
            if (existingUser.role === "admin") {
                console.log("Admin account already exists.");
            } else {
                console.log(
                    "An account with this email already exists. Use a different ADMIN_EMAIL."
                );
            }

            return;
        }

        const admin = await User.create({
            name: ADMIN_NAME.trim(),
            email: ADMIN_EMAIL.toLowerCase().trim(),
            password: ADMIN_PASSWORD,
            role: "admin",
            isActive: true,
            isEmailVerified: true
        });

        console.log("Admin account created successfully.");
        console.log(`Admin Email: ${admin.email}`);

    } catch (error) {
        console.error("Admin Creation Error:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
