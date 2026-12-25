
const express = require("express");
const router = express.Router();

const {
    createInspection,
    getTenantInspections,
    getOwnerInspections,
    getInspectionById,
    updateInspectionStatus
} = require("../controllers/propertyInspectionController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

router.use(protect);

// Create inspection
router.post(
    "/",
    authorize("owner", "tenant"),
    createInspection
);

// Tenant inspections
router.get(
    "/tenant",
    authorize("tenant"),
    getTenantInspections
);

// Owner inspections
router.get(
    "/owner",
    authorize("owner"),
    getOwnerInspections
);

// Update inspection
router.patch(
    "/:id/status",
    authorize("owner", "tenant"),
    updateInspectionStatus
);

// Get single inspection
router.get(
    "/:id",
    authorize("owner", "tenant"),
    getInspectionById
);

module.exports = router;
