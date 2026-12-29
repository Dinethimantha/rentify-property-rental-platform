
const express = require("express");
const router = express.Router();

const {
    getAdminDashboard
} = require("../controllers/adminDashboardController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Admin authentication required
router.use(protect, authorize("admin"));

// Get admin dashboard statistics and recent activities
router.get("/", getAdminDashboard);

module.exports = router;
