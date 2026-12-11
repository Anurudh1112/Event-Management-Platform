
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  uploadBanner,
} = require("../controllers/uploadController");

router.post(
  "/banner",
  protect,
  upload.single("image"),
  uploadBanner
);

module.exports = router;
