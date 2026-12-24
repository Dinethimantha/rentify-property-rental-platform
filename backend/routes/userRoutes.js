
const express = require("express");
const router = express.Router();

const { getMyProfile } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

// GET /api/users/me
router.get("/me", protect, getMyProfile);

module.exports = router;
