
const express = require("express");
const router = express.Router();

const {
    createRentalApplication,
    getMyRentalApplications,
    getOwnerRentalApplications,
    getRentalApplicationById,
    reviewRentalApplication,
    withdrawRentalApplication
} = require("../controllers/rentalApplicationController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// All rental application routes require authentication
router.use(protect);

// Tenant routes
router.post("/", authorize("tenant"), createRentalApplication);

router.get("/my-applications", authorize("tenant"), getMyRentalApplications);

router.patch("/:id/withdraw", authorize("tenant"), withdrawRentalApplication);

// Owner routes
router.get("/received", authorize("owner"), getOwnerRentalApplications);

router.patch("/:id/review", authorize("owner"), reviewRentalApplication);

// Tenant or owner can view an application they are involved in
router.get("/:id", getRentalApplicationById);

module.exports = router;
