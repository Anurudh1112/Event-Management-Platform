
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
        type: String,
        unique: true,
        sparse: true,
    },
    description: {
      type: String,
      default: "",
    },
    bannerImage: {
      type: String,
      default: "",
    },
    eventDate: {
      type: Date,
      required: true,
    },
    startTime: {
      type: String,
      default: "",
    },
    endTime: {
      type: String,
      default: "",
    },
    venue: {
      type: String,
      default: "",
    },
    landingPage: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    formFields: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    ticketCategories: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    registrationStart: {
      type: Date,
      default: null,
    },
    registrationEnd: {
      type: Date,
      default: null,
    },
    capacity: {
      type: Number,
      default: null,
    },
    published: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Event", eventSchema);
