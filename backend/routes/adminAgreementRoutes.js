
const express = require("express");
const router = express.Router();

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const {
    getAllAdminAgreements,
    getAdminAgreementById
} = require("../controllers/adminAgreementController");

router.use(protect);
router.use(authorize("admin"));

router.get("/", getAllAdminAgreements);
router.get("/:id", getAdminAgreementById);

module.exports = router;
