
const express = require("express");
const router = express.Router();

const {
    createProperty,
    getMyProperties,
    getMyPropertyById,
    updateProperty,
    deleteProperty
} = require("../controllers/propertyController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// All routes require an authenticated owner
router.use(protect, authorize("owner"));

// POST /api/properties
router.post("/", createProperty);

// GET /api/properties/my-properties
router.get("/my-properties", getMyProperties);

// GET /api/properties/my-properties/:id
router.get("/my-properties/:id", getMyPropertyById);

// PUT /api/properties/:id
router.put("/:id", updateProperty);

// DELETE /api/properties/:id
router.delete("/:id", deleteProperty);

module.exports = router;
