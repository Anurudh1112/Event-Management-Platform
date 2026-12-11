
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getDashboardStats,
} = require("../controllers/dashboardController");

// All dashboard routes require organization authentication
router.get("/stats", protect, getDashboardStats);

module.exports = router;
