
const express = require("express");
const router = express.Router();

const {
    createRentalAgreement,
    getOwnerRentalAgreements,
    getTenantRentalAgreements,
    getRentalAgreementById,
    respondToRentalAgreement
} = require("../controllers/rentalAgreementController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// All rental agreement routes require authentication
router.use(protect);

// Owner routes
router.post("/", authorize("owner"), createRentalAgreement);

router.get("/owner", authorize("owner"), getOwnerRentalAgreements);

// Tenant routes
router.get("/tenant", authorize("tenant"), getTenantRentalAgreements);

router.patch(
    "/:id/respond",
    authorize("tenant"),
    respondToRentalAgreement
);

// Owner or tenant can view an agreement they are involved in
router.get("/:id", getRentalAgreementById);

module.exports = router;
