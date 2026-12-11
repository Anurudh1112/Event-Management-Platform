
const crypto = require("crypto");
const Event = require("../models/Event");

// Allowed fields for creating and updating events
const allowedFields = [
  "title",
  "description",
  "bannerImage",
  "eventDate",
  "startTime",
  "endTime",
  "venue",
  "landingPage",
  "formFields",
  "ticketCategories",
  "registrationStart",
  "registrationEnd",
  "capacity",
  "published",
];

// Create Event
const createEvent = async (req, res) => {
  try {
    const { title, eventDate } = req.body;

    if (!title || !eventDate) {
      return res.status(400).json({
        message: "Event title and date are required.",
      });
    }

    const eventData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        eventData[field] = req.body[field];
      }
    });

    // Generate a unique public URL slug
    const baseSlug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const slug = `${baseSlug}-${crypto.randomBytes(3).toString("hex")}`;

    const event = await Event.create({
      ...eventData,
      slug,
      organization: req.organization._id,
    });

    res.status(201).json({
      message: "Event created successfully.",
      event,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create event.",
      error: error.message,
    });
  }
};

// Get All Events of Logged-in Organization
const getEvents = async (req, res) => {
  try {
    const events = await Event.find({
      organization: req.organization._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: events.length,
      events,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch events.",
      error: error.message,
    });
  }
};

// Get Single Event
const getEventById = async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      organization: req.organization._id,
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found.",
      });
    }

    res.status(200).json({ event });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch event.",
      error: error.message,
    });
  }
};

// Update Event and Publish/Unpublish
const updateEvent = async (req, res) => {
  try {
    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    const event = await Event.findOneAndUpdate(
      {
        _id: req.params.id,
        organization: req.organization._id,
      },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        message: "Event not found.",
      });
    }

    res.status(200).json({
      message: "Event updated successfully.",
      event,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update event.",
      error: error.message,
    });
  }
};

// Delete Event
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findOneAndDelete({
      _id: req.params.id,
      organization: req.organization._id,
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found.",
      });
    }

    res.status(200).json({
      message: "Event deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete event.",
      error: error.message,
    });
  }
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
