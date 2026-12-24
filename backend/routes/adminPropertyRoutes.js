
const express = require("express");
const router = express.Router();

const {
    getAllProperties,
    getPendingProperties,
    getAdminPropertyById,
    approveProperty,
    rejectProperty
} = require("../controllers/adminPropertyController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// All admin property routes require admin authentication
router.use(protect, authorize("admin"));

// Get all properties
router.get("/", getAllProperties);

// Get pending properties
router.get("/pending", getPendingProperties);

// Get single property details
router.get("/:id", getAdminPropertyById);

// Approve property
router.patch("/:id/approve", approveProperty);

// Reject property
router.patch("/:id/reject", rejectProperty);

module.exports = router;
