
const express = require("express");
const router = express.Router();

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const {
    getAllAdminMaintenanceRequests,
    getAdminMaintenanceRequestById
} = require("../controllers/adminMaintenanceController");

router.use(protect);
router.use(authorize("admin"));

router.get("/", getAllAdminMaintenanceRequests);
router.get("/:id", getAdminMaintenanceRequestById);

module.exports = router;
