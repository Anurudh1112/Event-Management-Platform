
const crypto = require("crypto");

const Event = require("../models/Event");
const Registration = require("../models/Registration");

const validateRegistrationForm = require("../utils/validateRegistrationForm");
const sendRegistrationEmail = require("../utils/sendRegistrationEmail");

const createRegistration = async (req, res) => {
  try {
    const { slug } = req.params;

    const {
      participantName,
      participantEmail,
      participantPhone,
      ticketCategory,
      formResponses,
    } = req.body;

    // Validate participant details
    if (
      typeof participantName !== "string" ||
      !participantName.trim() ||
      typeof participantEmail !== "string" ||
      !participantEmail.trim()
    ) {
      return res.status(400).json({
        message: "Participant name and email are required.",
      });
    }

    const email = participantEmail.trim().toLowerCase();
    const name = participantName.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    // Form responses must be an object
    if (
      formResponses !== undefined &&
      (
        formResponses === null ||
        typeof formResponses !== "object" ||
        Array.isArray(formResponses)
      )
    ) {
      return res.status(400).json({
        message: "Invalid registration form responses.",
      });
    }

    // Find published event
    const event = await Event.findOne({
      slug,
      published: true,
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found or not published.",
      });
    }

    const now = new Date();

    // Check registration opening date
    if (
      event.registrationStart &&
      now < new Date(event.registrationStart)
    ) {
      return res.status(400).json({
        message: "Registration has not started yet.",
      });
    }

    // Check registration closing date
    if (
      event.registrationEnd &&
      now > new Date(event.registrationEnd)
    ) {
      return res.status(400).json({
        message: "Registration has closed.",
      });
    }

    // Check overall event capacity
    const totalRegistrations = await Registration.countDocuments({
      event: event._id,
      status: "confirmed",
    });

    if (
      event.capacity !== null &&
      event.capacity !== undefined &&
      totalRegistrations >= event.capacity
    ) {
      return res.status(400).json({
        message: "This event has reached its registration capacity.",
      });
    }

    // Validate ticket category
    let selectedCategory = null;

    const categories = Array.isArray(event.ticketCategories)
      ? event.ticketCategories
      : [];

    if (categories.length > 0) {
      if (!ticketCategory) {
        return res.status(400).json({
          message: "Please select a ticket category.",
        });
      }

      selectedCategory = categories.find(
        (category) => category.name === ticketCategory
      );

      if (!selectedCategory) {
        return res.status(400).json({
          message: "Please select a valid ticket category.",
        });
      }

      // Check individual ticket category capacity
      if (
        selectedCategory.capacity !== null &&
        selectedCategory.capacity !== undefined
      ) {
        const categoryRegistrations = await Registration.countDocuments({
          event: event._id,
          ticketCategory: selectedCategory.name,
          status: "confirmed",
        });

        if (categoryRegistrations >= selectedCategory.capacity) {
          return res.status(400).json({
            message: "This ticket category is sold out.",
          });
        }
      }
    }

    // Validate dynamic registration form
    const validation = validateRegistrationForm(
      event.formFields || [],
      formResponses || {}
    );

    if (!validation.isValid) {
      return res.status(400).json({
        message: "Please correct the registration form errors.",
        errors: validation.errors,
      });
    }

    // Generate registration ID
    const registrationId = `REG-${crypto
      .randomBytes(4)
      .toString("hex")
      .toUpperCase()}`;

    // Save registration
    const registration = await Registration.create({
      event: event._id,
      organization: event.organization,
      registrationId,
      participantName: name,
      participantEmail: email,
      participantPhone: participantPhone || "",
      ticketCategory: selectedCategory
        ? selectedCategory.name
        : "",
      formResponses: formResponses || {},
    });

    // Send confirmation email
    // Email failure will not cancel a successful registration
    const emailSent = await sendRegistrationEmail(registration, event);

    return res.status(201).json({
      message: "Registration completed successfully.",
      emailSent,
      registration: {
        registrationId: registration.registrationId,
        participantName: registration.participantName,
        participantEmail: registration.participantEmail,
        ticketCategory: registration.ticketCategory,
        eventTitle: event.title,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Registration failed.",
      error: error.message,
    });
  }
};

module.exports = {
  createRegistration,
};
