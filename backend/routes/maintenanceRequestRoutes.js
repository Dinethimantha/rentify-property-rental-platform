
const express = require("express");
const router = express.Router();

const {
    createMaintenanceRequest,
    getTenantMaintenanceRequests,
    getOwnerMaintenanceRequests,
    getMaintenanceRequestById,
    updateMaintenanceRequestStatus
} = require("../controllers/maintenanceRequestController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

router.use(protect);

// Tenant routes
router.post(
    "/",
    authorize("tenant"),
    createMaintenanceRequest
);

router.get(
    "/tenant",
    authorize("tenant"),
    getTenantMaintenanceRequests
);

// Owner routes
router.get(
    "/owner",
    authorize("owner"),
    getOwnerMaintenanceRequests
);

router.patch(
    "/:id/status",
    authorize("owner"),
    updateMaintenanceRequestStatus
);

// Owner or tenant
router.get(
    "/:id",
    getMaintenanceRequestById
);

module.exports = router;
