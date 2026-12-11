
const Event = require("../models/Event");
const Booking = require("../models/Booking");

// Create Event
const createEvent = async (req, res) => {
  try {
    const {
      name,
      eventCode,
      description,
      venue,
      category,
      eventDate,
      ticketPrice,
      totalSeats,
      availableSeats,
    } = req.body;

    if (
      !name ||
      !eventCode ||
      !description ||
      !venue ||
      !category ||
      !eventDate ||
      ticketPrice === undefined ||
      totalSeats === undefined ||
      availableSeats === undefined
    ) {
      return res.status(400).json({
        message: "All required fields are needed",
      });
    }

    if (/\s/.test(eventCode)) {
      return res.status(400).json({
        message: "Event code cannot contain spaces",
      });
    }

    if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
      return res.status(400).json({
        message: "Ticket price must be a valid non-negative number",
      });
    }

    if (!Number.isInteger(totalSeats) || totalSeats < 1) {
      return res.status(400).json({
        message: "Total seats must be at least 1",
      });
    }

    if (!Number.isInteger(availableSeats) || availableSeats < 0) {
      return res.status(400).json({
        message: "Available seats cannot be negative",
      });
    }

    if (availableSeats > totalSeats) {
      return res.status(400).json({
        message: "Available seats cannot exceed total seats",
      });
    }

    const selectedDate = new Date(eventDate);

    if (isNaN(selectedDate.getTime())) {
      return res.status(400).json({
        message: "Please provide a valid event date",
      });
    }

    if (selectedDate < new Date()) {
      return res.status(400).json({
        message: "Event date cannot be in the past",
      });
    }

    const existingEvent = await Event.findOne({
      eventCode: eventCode.toUpperCase(),
    });

    if (existingEvent) {
      return res.status(409).json({
        message: "Event code already exists",
      });
    }

    const newEvent = await Event.create({
      name: name.trim(),
      eventCode: eventCode.toUpperCase(),
      description: description.trim(),
      venue: venue.trim(),
      category: category.trim(),
      eventDate: selectedDate,
      ticketPrice,
      totalSeats,
      availableSeats,
    });

    return res.status(201).json({
      message: "Event created successfully",
      event: newEvent,
    });
  } catch (error) {
    console.error("Create Event Error:", error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Get Upcoming Events
const getUpcomingEvents = async (req, res) => {
  try {
    const {
      name,
      venue,
      category,
      date,
      minPrice,
      maxPrice,
    } = req.query || {};

    const currentDate = new Date();

    const filters = {
      eventDate: {
        $gte: currentDate,
      },
    };

    if (name?.trim()) {
      filters.name = {
        $regex: name.trim(),
        $options: "i",
      };
    }

    if (venue?.trim()) {
      filters.venue = {
        $regex: venue.trim(),
        $options: "i",
      };
    }

    if (category?.trim()) {
      filters.category = {
        $regex: category.trim(),
        $options: "i",
      };
    }

    if (date) {
      const selectedDate = new Date(`${date}T00:00:00.000Z`);

      if (isNaN(selectedDate.getTime())) {
        return res.status(400).json({
          message: "Please provide a valid search date",
        });
      }

      const nextDate = new Date(selectedDate);
      nextDate.setUTCDate(nextDate.getUTCDate() + 1);

      filters.eventDate = {
        $gte: new Date(
          Math.max(selectedDate.getTime(), currentDate.getTime())
        ),
        $lt: nextDate,
      };
    }

    const hasMinPrice = minPrice !== undefined && minPrice !== "";
    const hasMaxPrice = maxPrice !== undefined && maxPrice !== "";

    if (hasMinPrice || hasMaxPrice) {
      filters.ticketPrice = {};

      if (hasMinPrice) {
        const minimum = Number(minPrice);

        if (!Number.isFinite(minimum) || minimum < 0) {
          return res.status(400).json({
            message: "Minimum price must be a valid non-negative number",
          });
        }

        filters.ticketPrice.$gte = minimum;
      }

      if (hasMaxPrice) {
        const maximum = Number(maxPrice);

        if (!Number.isFinite(maximum) || maximum < 0) {
          return res.status(400).json({
            message: "Maximum price must be a valid non-negative number",
          });
        }

        filters.ticketPrice.$lte = maximum;
      }

      if (
        filters.ticketPrice.$gte !== undefined &&
        filters.ticketPrice.$lte !== undefined &&
        filters.ticketPrice.$gte > filters.ticketPrice.$lte
      ) {
        return res.status(400).json({
          message: "Minimum price cannot exceed maximum price",
        });
      }
    }

    const events = await Event.find(filters).sort({
      eventDate: 1,
    });

    return res.status(200).json({
      events,
    });
  } catch (error) {
    console.error("Get Upcoming Events Error:", error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Update Event
const updateEvent = async (req, res) => {
  try {
    const eventId = req.params.id;

    const {
      name,
      eventCode,
      description,
      venue,
      category,
      eventDate,
      ticketPrice,
      totalSeats,
    } = req.body;

    if (
      !name?.trim() ||
      !eventCode?.trim() ||
      !description?.trim() ||
      !venue?.trim() ||
      !category?.trim() ||
      !eventDate ||
      ticketPrice === undefined ||
      totalSeats === undefined
    ) {
      return res.status(400).json({
        message: "All required fields are needed",
      });
    }

    if (/\s/.test(eventCode)) {
      return res.status(400).json({
        message: "Event code cannot contain spaces",
      });
    }

    if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
      return res.status(400).json({
        message: "Ticket price must be a valid non-negative number",
      });
    }

    if (!Number.isInteger(totalSeats) || totalSeats < 1) {
      return res.status(400).json({
        message: "Total seats must be a positive integer",
      });
    }

    const selectedDate = new Date(eventDate);

    if (isNaN(selectedDate.getTime())) {
      return res.status(400).json({
        message: "Please provide a valid event date",
      });
    }

    if (selectedDate < new Date()) {
      return res.status(400).json({
        message: "Event date cannot be in the past",
      });
    }

    const existingEvent = await Event.findById(eventId);

    if (!existingEvent) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    const duplicateCode = await Event.findOne({
      eventCode: eventCode.toUpperCase(),
      _id: { $ne: eventId },
    });

    if (duplicateCode) {
      return res.status(409).json({
        message: "Event code already exists",
      });
    }

    const soldSeats =
      existingEvent.totalSeats - existingEvent.availableSeats;

    if (totalSeats < soldSeats) {
      return res.status(400).json({
        message: "Total seats cannot be less than already booked seats",
      });
    }

    existingEvent.name = name.trim();
    existingEvent.eventCode = eventCode.toUpperCase();
    existingEvent.description = description.trim();
    existingEvent.venue = venue.trim();
    existingEvent.category = category.trim();
    existingEvent.eventDate = selectedDate;
    existingEvent.ticketPrice = ticketPrice;
    existingEvent.totalSeats = totalSeats;
    existingEvent.availableSeats = totalSeats - soldSeats;

    const updatedEvent = await existingEvent.save();

    return res.status(200).json({
      message: "Event updated successfully",
      event: updatedEvent,
    });
  } catch (error) {
    console.error("Update Event Error:", error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Delete Event
const deleteEvent = async (req, res) => {
  try {
    const eventId = req.params.id;

    const existingEvent = await Event.findById(eventId);

    if (!existingEvent) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    const bookingCount = await Booking.countDocuments({
      event: eventId,
    });

    if (bookingCount > 0) {
      return res.status(409).json({
        message: "This event cannot be deleted because booking records exist.",
      });
    }

    const deletedEvent = await Event.findByIdAndDelete(eventId);

    return res.status(200).json({
      message: "Event deleted successfully",
      event: deletedEvent,
    });
  } catch (error) {
    console.error("Delete Event Error:", error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Add More Seats
const addSeats = async (req, res) => {
  try {
    const { additionalSeats } = req.body;

    if (
      !Number.isInteger(additionalSeats) ||
      additionalSeats <= 0
    ) {
      return res.status(400).json({
        message: "Additional seats must be a positive integer",
      });
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      {
        $inc: {
          totalSeats: additionalSeats,
          availableSeats: additionalSeats,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!updatedEvent) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    return res.status(200).json({
      message: "Seats added successfully",
      event: updatedEvent,
    });
  } catch (error) {
    console.error("Add Seats Error:", error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

module.exports = {
  createEvent,
  getUpcomingEvents,
  updateEvent,
  deleteEvent,
  addSeats,
};
