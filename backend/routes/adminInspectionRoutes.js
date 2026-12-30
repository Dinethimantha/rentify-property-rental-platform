
const express = require("express");
const router = express.Router();

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const {
    getAllAdminInspections,
    getAdminInspectionById
} = require("../controllers/adminInspectionController");

router.use(protect);
router.use(authorize("admin"));

router.get("/", getAllAdminInspections);
router.get("/:id", getAdminInspectionById);

module.exports = router;
