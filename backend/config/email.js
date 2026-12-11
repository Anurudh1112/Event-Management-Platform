const nodemailer = require("nodemailer");

const sendRegistrationConfirmation = async ({
  to,
  participantName,
  event,
  registrationId,
  ticketCategory,
}) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: Number(process.env.EMAIL_PORT || 587),
    secure: Number(process.env.EMAIL_PORT || 587) === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to,
    subject: `Registration confirmed: ${event.title}`,
    text: [
      `Hello ${participantName},`,
      "",
      `Your registration for "${event.title}" is confirmed.`,
      `Registration ID: ${registrationId}`,
      ticketCategory ? `Ticket category: ${ticketCategory}` : "",
      `Event date: ${new Date(event.eventDate).toLocaleDateString()}`,
      event.venue ? `Venue: ${event.venue}` : "",
      "",
      "Thank you for registering.",
    ].filter(Boolean).join("\n"),
  });

  return true;
};

module.exports = sendRegistrationConfirmation;