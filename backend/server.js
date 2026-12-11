
const dotenv = require("dotenv");

// Load environment variables before importing route modules
dotenv.config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const publicEventRoutes = require("./routes/publicEventRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const registrationManagementRoutes = require("./routes/registrationManagementRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Authentication routes
app.use("/api/auth", authRoutes);

// Organization event management routes
app.use("/api/events", eventRoutes);

// Public event routes
app.use("/api/public/events", publicEventRoutes);

// Dashboard routes
app.use("/api/dashboard", dashboardRoutes);

// Participant management routes
app.use("/api/registrations", registrationManagementRoutes);

// Image upload routes
app.use("/api/uploads", uploadRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("Event Management Platform API is running!");
});

// Error handler
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  res.status(error.status || 400).json({
    message: error.message || "Request failed.",
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
