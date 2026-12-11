
const Organization = require("../models/Organization");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Organization Registration
const registerOrganization = async (req, res) => {
  try {
    const { organizationName, email, password } = req.body;

    if (!organizationName || !email || !password) {
      return res.status(400).json({
        message: "Please provide organization name, email, and password.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    const existingOrganization = await Organization.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingOrganization) {
      return res.status(409).json({
        message: "An organization with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const organization = await Organization.create({
      organizationName,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { id: organization._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Organization registered successfully.",
      token,
      organization: {
        id: organization._id,
        organizationName: organization.organizationName,
        email: organization.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Registration failed.",
      error: error.message,
    });
  }
};

// Organization Login
const loginOrganization = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide email and password.",
      });
    }

    const organization = await Organization.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!organization) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      organization.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      { id: organization._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      message: "Login successful.",
      token,
      organization: {
        id: organization._id,
        organizationName: organization.organizationName,
        email: organization.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Login failed.",
      error: error.message,
    });
  }
};

module.exports = {
  registerOrganization,
  loginOrganization,
};