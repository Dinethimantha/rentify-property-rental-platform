
const express = require("express");
const router = express.Router();

const {
    createRentPayment,
    getOwnerRentPayments,
    getTenantRentPayments,
    getRentPaymentById,
    submitRentPayment,
    reviewRentPayment
} = require("../controllers/rentPaymentController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

router.use(protect);

// Owner routes
router.post("/", authorize("owner"), createRentPayment);
router.get("/owner", authorize("owner"), getOwnerRentPayments);
router.patch("/:id/review", authorize("owner"), reviewRentPayment);

// Tenant routes
router.get("/tenant", authorize("tenant"), getTenantRentPayments);
router.patch("/:id/submit", authorize("tenant"), submitRentPayment);

// Owner or tenant
router.get("/:id", getRentPaymentById);

module.exports = router;
