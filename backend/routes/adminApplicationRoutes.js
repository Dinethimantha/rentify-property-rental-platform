const express = require("express");
const router = express.Router();

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const {
    getAllAdminApplications,
    getAdminApplicationById
} = require("../controllers/adminApplicationController");

router.use(protect);
router.use(authorize("admin"));

router.get("/", getAllAdminApplications);
router.get("/:id", getAdminApplicationById);

module.exports = router;