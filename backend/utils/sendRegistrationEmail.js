
const nodemailer = require("nodemailer");

const escapeHTML = (value) => {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
};

const sendRegistrationEmail = async (registration, event) => {
  try {
    // Skip email if SMTP configuration is not available
    const requiredVariables = [
      "SMTP_HOST",
      "SMTP_PORT",
      "SMTP_USER",
      "SMTP_PASS",
      "EMAIL_FROM",
    ];

    const missingVariables = requiredVariables.filter(
      (variable) => !process.env[variable]
    );

    if (missingVariables.length > 0) {
      console.log(
        "Registration email skipped. SMTP environment variables are not configured."
      );

      return false;
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const participantName = escapeHTML(registration.participantName);
    const eventTitle = escapeHTML(event.title);
    const registrationId = escapeHTML(registration.registrationId);
    const ticketCategory = escapeHTML(
      registration.ticketCategory || "General"
    );
    const venue = escapeHTML(event.venue || "To be announced");

    const eventDate = event.eventDate
      ? new Date(event.eventDate).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "To be announced";

    const safeEventDate = escapeHTML(eventDate);

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: registration.participantEmail,
      subject: `Registration Confirmed - ${event.title}`,
      text: `
Hello ${registration.participantName},

Your registration has been confirmed!

Event: ${event.title}
Registration ID: ${registration.registrationId}
Date: ${eventDate}
Venue: ${event.venue || "To be announced"}
Ticket Category: ${registration.ticketCategory || "General"}

Please keep your registration ID for future reference.

Thank you!
      `,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #333;">
          <h2 style="color: #2563eb;">Registration Confirmed!</h2>

          <p>Hello ${participantName},</p>

          <p>Your registration for <strong>${eventTitle}</strong> has been successfully confirmed.</p>

          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px;">
            <h3>Registration Details</h3>

            <p><strong>Registration ID:</strong> ${registrationId}</p>
            <p><strong>Event:</strong> ${eventTitle}</p>
            <p><strong>Date:</strong> ${safeEventDate}</p>
            <p><strong>Venue:</strong> ${venue}</p>
            <p><strong>Ticket Category:</strong> ${ticketCategory}</p>
          </div>

          <p>Please keep your registration ID for future reference.</p>

          <p>Thank you for registering!</p>
        </div>
      `,
    });

    console.log(
      `Confirmation email sent to ${registration.participantEmail}`
    );

    return true;
  } catch (error) {
    console.error("Registration email failed:", error.message);
    return false;
  }
};

module.exports = sendRegistrationEmail;
