const Registration = require("../models/Registration");

const getRegistrations = async (req, res) => {
  try {
    const { search = "", eventId = "", status = "" } = req.query;

    const filter = {
      organization: req.organization._id,
    };

    if (eventId) {
      filter.event = eventId;
    }

    if (status && ["confirmed", "cancelled"].includes(status)) {
      filter.status = status;
    }

    if (search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { participantName: searchRegex },
        { participantEmail: searchRegex },
        { participantPhone: searchRegex },
        { registrationId: searchRegex },
      ];
    }

    const registrations = await Registration.find(filter)
      .populate("event", "title eventDate")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: registrations.length,
      registrations,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch registrations.",
      error: error.message,
    });
  }
};

const exportRegistrationsCSV = async (req, res) => {
  try {
    const { search = "", eventId = "", status = "" } = req.query;

    const filter = {
      organization: req.organization._id,
    };

    if (eventId) {
      filter.event = eventId;
    }

    if (status && ["confirmed", "cancelled"].includes(status)) {
      filter.status = status;
    }

    if (search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { participantName: searchRegex },
        { participantEmail: searchRegex },
        { participantPhone: searchRegex },
        { registrationId: searchRegex },
      ];
    }

    const registrations = await Registration.find(filter)
      .populate("event", "title")
      .sort({ createdAt: -1 });

    const escapeCSV = (value) => {
      let text = String(value ?? "");

      // Prevent spreadsheet formula injection.
      if (/^[=+\-@\t\r]/.test(text)) {
        text = `'${text}`;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const headers = [
      "Registration ID",
      "Participant Name",
      "Email",
      "Phone",
      "Event",
      "Ticket Category",
      "Status",
      "Registration Date",
    ];

    const rows = registrations.map((registration) => [
      registration.registrationId,
      registration.participantName,
      registration.participantEmail,
      registration.participantPhone,
      registration.event?.title || "",
      registration.ticketCategory,
      registration.status,
      registration.createdAt
        ? new Date(registration.createdAt).toISOString()
        : "",
    ]);

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="event-participants.csv"'
    );

    // UTF-8 BOM helps spreadsheet applications display text correctly.
    res.status(200).send("\uFEFF" + csv);
  } catch (error) {
    res.status(500).json({
      message: "Failed to export registrations.",
      error: error.message,
    });
  }
};

module.exports = {
  getRegistrations,
  exportRegistrationsCSV,
};