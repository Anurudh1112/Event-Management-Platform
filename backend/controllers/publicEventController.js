
const crypto = require("crypto");
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const sendRegistrationConfirmation = require("../config/email");

const getPublicEvent = async (req, res) => {
  try {
    const event = await Event.findOne({
      slug: req.params.slug,
      published: true,
    }).select("-organization");

    if (!event) {
      return res.status(404).json({
        message: "Event not found or not published.",
      });
    }

    res.status(200).json({
      message: "Event fetched successfully.",
      event,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch public event.",
      error: error.message,
    });
  }
};

const registerForEvent = async (req, res) => {
  try {
    const event = await Event.findOne({
      slug: req.params.slug,
      published: true,
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found or not published.",
      });
    }

    const now = new Date();

    // Check registration opening and closing dates.
    if (event.registrationStart && now < new Date(event.registrationStart)) {
      return res.status(400).json({
        message: "Registration has not opened yet.",
      });
    }

    if (event.registrationEnd && now > new Date(event.registrationEnd)) {
      return res.status(400).json({
        message: "Registration is closed.",
      });
    }

    const formData = req.body.formData || {};

    const participantName = String(formData.participantName || "").trim();
    const participantEmail = String(formData.participantEmail || "")
      .trim()
      .toLowerCase();
    const participantPhone = String(formData.participantPhone || "").trim();

    if (!participantName) {
      return res.status(400).json({
        message: "Participant name is required.",
      });
    }

    if (!participantEmail) {
      return res.status(400).json({
        message: "Participant email is required.",
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(participantEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    // Validate configured registration fields.
    const formFields = Array.isArray(event.formFields)
      ? event.formFields
      : [];

    for (const field of formFields) {
      if (!field.name) continue;

      const value = formData[field.name];
      const isEmpty =
        value === undefined ||
        value === null ||
        (typeof value === "string" && value.trim() === "");

      if (
        field.required &&
        (isEmpty || (field.type === "checkbox" && value !== true))
      ) {
        return res.status(400).json({
          message: `${field.label || field.name} is required.`,
        });
      }

      if (isEmpty) continue;

      if (field.type === "email" && !emailPattern.test(String(value))) {
        return res.status(400).json({
          message: `Please enter a valid ${field.label || "email address"}.`,
        });
      }

      if (field.type === "number" && !Number.isFinite(Number(value))) {
        return res.status(400).json({
          message: `${field.label || "This field"} must be a valid number.`,
        });
      }

      if (field.type === "select") {
        const allowedOptions = Array.isArray(field.options)
          ? field.options.map((option) => String(option).trim()).filter(Boolean)
          : [];

        if (!allowedOptions.includes(String(value))) {
          return res.status(400).json({
            message: `Please select a valid option for ${field.label || field.name}.`,
          });
        }
      }
    }

    // Find the selected free ticket category.
    const ticketCategories = Array.isArray(event.ticketCategories)
      ? event.ticketCategories
      : [];

    const selectedCategoryValue = String(req.body.ticketCategory || "");

    const selectedCategory = ticketCategories.find(
      (category) =>
        String(category.id) === selectedCategoryValue ||
        String(category.name) === selectedCategoryValue
    );

    if (ticketCategories.length > 0 && !selectedCategory) {
      return res.status(400).json({
        message: "Please select a valid ticket category.",
      });
    }

    // Check overall event capacity.
    const currentRegistrationCount = await Registration.countDocuments({
      event: event._id,
      status: "confirmed",
    });

    if (
      event.capacity !== null &&
      event.capacity !== undefined &&
      currentRegistrationCount >= Number(event.capacity)
    ) {
      return res.status(400).json({
        message: "Sorry, this event has reached its registration capacity.",
      });
    }

    // Check selected ticket category capacity.
    if (
      selectedCategory &&
      selectedCategory.capacity !== null &&
      selectedCategory.capacity !== undefined &&
      selectedCategory.capacity !== ""
    ) {
      const categoryRegistrationCount = await Registration.countDocuments({
        event: event._id,
        ticketCategory: selectedCategory.name,
        status: "confirmed",
      });

      if (categoryRegistrationCount >= Number(selectedCategory.capacity)) {
        return res.status(400).json({
          message:
            "This ticket category is sold out. Please select another category.",
        });
      }
    }

    // Store custom answers separately from standard participant details.
    const formResponses = {};

    for (const field of formFields) {
      if (
        field.name &&
        !["participantName", "participantEmail", "participantPhone"].includes(
          field.name
        )
      ) {
        formResponses[field.name] = formData[field.name];
      }
    }

    const registrationId = `REG-${Date.now()}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    // Save registration in MongoDB.
    const registration = await Registration.create({
      event: event._id,
      organization: event.organization,
      registrationId,
      participantName,
      participantEmail,
      participantPhone,
      ticketCategory: selectedCategory ? selectedCategory.name : "",
      formResponses,
      status: "confirmed",
    });

    // Send confirmation email asynchronously.
    // The registration response will not wait for SMTP.
    setImmediate(async () => {
      try {
        await sendRegistrationConfirmation({
          to: participantEmail,
          participantName,
          event,
          registrationId,
          ticketCategory: selectedCategory ? selectedCategory.name : "",
        });

        console.log(
          `Registration confirmation email sent for ${registrationId}`
        );
      } catch (emailError) {
        console.error(
          "Registration confirmation email failed:",
          emailError.message
        );
      }
    });

    // Return registration success immediately.
    return res.status(201).json({
      message: "Your registration was successful.",
      registration: {
        registrationId: registration.registrationId,
        participantName: registration.participantName,
        participantEmail: registration.participantEmail,
        ticketCategory: registration.ticketCategory,
        eventTitle: event.title,
      },
      emailSent: false,
      emailMessage:
        "Registration successful. Confirmation email may not be available.",
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Failed to complete registration.",
      error: error.message,
    });
  }
};

module.exports = {
  getPublicEvent,
  registerForEvent,
};
