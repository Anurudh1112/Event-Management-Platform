const express = require("express");
const router = express.Router();

const {
  getPublicEvent,
  registerForEvent,
} = require("../controllers/publicEventController");

router.get("/:slug", getPublicEvent);
router.post("/:slug/register", registerForEvent);

module.exports = router;