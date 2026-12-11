const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getRegistrations,
  exportRegistrationsCSV,
} = require("../controllers/registrationManagementController");

router.use(protect);

router.get("/export/csv", exportRegistrationsCSV);
router.get("/", getRegistrations);

module.exports = router;