
const express = require("express");
const router = express.Router();

const {
    createProperty,
    getMyProperties,
    getMyPropertyById,
    updateProperty,
    deleteProperty,
    getPublicProperties,
    getPublicPropertyById
} = require("../controllers/propertyController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Public property listing
router.get("/public", getPublicProperties);

// Public property details
router.get("/public/:id", getPublicPropertyById);

// All remaining routes require an authenticated owner
router.use(protect, authorize("owner"));

// Create property
router.post("/", createProperty);

// Get owner's properties
router.get("/my-properties", getMyProperties);

// Get single owner's property
router.get("/my-properties/:id", getMyPropertyById);

// Update property
router.put("/:id", updateProperty);

// Delete property
router.delete("/:id", deleteProperty);

module.exports = router;
