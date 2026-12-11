
const express = require("express");
const router = express.Router();

const {
  registerOrganization,
  loginOrganization,
} = require("../controllers/authController");

// Organization registration
router.post("/register", registerOrganization);

// Organization login
router.post("/login", loginOrganization);

module.exports = router;
