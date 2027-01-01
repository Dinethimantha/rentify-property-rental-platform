
const express = require("express");
const router = express.Router();

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const {
    getAllAdminRentPayments,
    getAdminRentPaymentById
} = require("../controllers/adminRentPaymentController");

router.use(protect);
router.use(authorize("admin"));

router.get("/", getAllAdminRentPayments);
router.get("/:id", getAdminRentPaymentById);

module.exports = router;
