
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const adminPropertyRoutes = require("./routes/adminPropertyRoutes");
const adminDashboardRoutes = require("./routes/adminDashboardRoutes");
const rentalApplicationRoutes = require("./routes/rentalApplicationRoutes");
const rentalAgreementRoutes = require("./routes/rentalAgreementRoutes");
const rentPaymentRoutes = require("./routes/rentPaymentRoutes");
const maintenanceRequestRoutes = require("./routes/maintenanceRequestRoutes");
const propertyInspectionRoutes = require("./routes/propertyInspectionRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

dotenv.config();

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/admin/properties", adminPropertyRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/rental-applications", rentalApplicationRoutes);
app.use("/api/rental-agreements", rentalAgreementRoutes);
app.use("/api/rent-payments", rentPaymentRoutes);
app.use("/api/maintenance-requests", maintenanceRequestRoutes);
app.use("/api/property-inspections", propertyInspectionRoutes);
app.use("/api/notifications", notificationRoutes);

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Rentify API"
    });
});

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Rentify API is running",
        timestamp: new Date()
    });
});

// Handle undefined routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.originalUrl}`
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("Server Error:", err);

    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Rentify Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server Startup Failed:", error.message);
        process.exit(1);
    }
};

startServer();
