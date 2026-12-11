
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} = require("../controllers/eventController");

// All routes below require organization authentication
router.use(protect);

// Create event
router.post("/", createEvent);

// Get all organization events
router.get("/", getEvents);

// Get single event
router.get("/:id", getEventById);

// Update event
router.put("/:id", updateEvent);

// Delete event
router.delete("/:id", deleteEvent);

module.exports = router;
