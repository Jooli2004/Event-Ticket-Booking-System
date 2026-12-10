
const Event = require("../models/Event");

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

    if (ticketPrice < 0) {
      return res.status(400).json({
        message: "Ticket price cannot be negative",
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

    const currentDate = new Date();

    if (selectedDate < currentDate) {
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
      name,
      eventCode: eventCode.toUpperCase(),
      description,
      venue,
      category,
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
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Get Upcoming Events with Search and Filters
const getUpcomingEvents = async (req, res) => {
  try {
    const currentDate = new Date();
    const { name, venue, category, date, minPrice, maxPrice } = req.query || {};
    const filters = {
      eventDate: { $gte: currentDate },
    };

    if (name) {
      filters.name = {
        $regex: name,
        $options: "i",
      };
    }

    if (venue) {
      filters.venue = {
        $regex: venue,
        $options: "i",
      };
    }

    if (category) {
      filters.category = {
        $regex: category,
        $options: "i",
      };
    }

    if (date) {
      const selectedDate = new Date(date);

      if (isNaN(selectedDate.getTime())) {
        return res.status(400).json({
          message: "Please provide a valid search date",
        });
      }

      const nextDate = new Date(selectedDate);
      nextDate.setDate(nextDate.getDate() + 1);

      filters.eventDate = {
        $gte: selectedDate,
        $lt: nextDate,
      };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filters.ticketPrice = {};

      if (minPrice !== undefined) {
        const minimum = Number(minPrice);

        if (!Number.isFinite(minimum) || minimum < 0) {
          return res.status(400).json({
            message: "Minimum price must be a valid non-negative number",
          });
        }

        filters.ticketPrice.$gte = minimum;
      }

      if (maxPrice !== undefined) {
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
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

module.exports = {
  createEvent,
  getUpcomingEvents,
};
