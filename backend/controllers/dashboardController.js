
const Event = require("../models/Event");
const Registration = require("../models/Registration");

const getDashboardStats = async (req, res) => {
  try {
    const organizationId = req.organization._id;
    const today = new Date();

    // Fetch dashboard statistics
    const [
      totalEvents,
      publishedEvents,
      draftEvents,
      totalRegistrations,
      confirmedRegistrations,
      upcomingEvents,
      recentRegistrations,
      events,
      registrationCounts,
    ] = await Promise.all([
      Event.countDocuments({
        organization: organizationId,
      }),

      Event.countDocuments({
        organization: organizationId,
        published: true,
      }),

      Event.countDocuments({
        organization: organizationId,
        published: false,
      }),

      Registration.countDocuments({
        organization: organizationId,
      }),

      Registration.countDocuments({
        organization: organizationId,
        status: "confirmed",
      }),

      Event.countDocuments({
        organization: organizationId,
        eventDate: { $gte: today },
      }),

      Registration.find({
        organization: organizationId,
      })
        .populate("event", "title eventDate")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      Event.find({
        organization: organizationId,
      })
        .select("_id title eventDate")
        .lean(),

      Registration.aggregate([
        {
          $match: {
            organization: organizationId,
            status: "confirmed",
          },
        },
        {
          $group: {
            _id: "$event",
            registrations: { $sum: 1 },
          },
        },
      ]),
    ]);

    // Prepare event-wise registration performance
    const registrationMap = new Map(
      registrationCounts.map((item) => [
        item._id.toString(),
        item.registrations,
      ])
    );

    const eventPerformance = events
      .map((event) => ({
        eventId: event._id,
        title: event.title,
        registrations: registrationMap.get(event._id.toString()) || 0,
      }))
      .sort((a, b) => b.registrations - a.registrations)
      .slice(0, 8);

    res.status(200).json({
      stats: {
        totalEvents,
        publishedEvents,
        draftEvents,
        totalRegistrations,
        confirmedRegistrations,
        upcomingEvents,
      },
      recentRegistrations,
      eventPerformance,
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error.message);

    res.status(500).json({
      message: "Failed to fetch dashboard statistics.",
      error: error.message,
    });
  }
};

module.exports = {
  getDashboardStats,
};
