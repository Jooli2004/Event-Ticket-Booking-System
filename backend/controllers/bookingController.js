
const Booking = require("../models/Booking");
const Event = require("../models/Event");

// Create Booking
const createBooking = async (req, res) => {
  try {
    const { eventId, ticketCount } = req.body;

    if (!eventId || ticketCount === undefined) {
      return res.status(400).json({
        message: "Event ID and ticket count are required",
      });
    }

    if (!Number.isInteger(ticketCount) || ticketCount <= 0) {
      return res.status(400).json({
        message: "Ticket count must be a positive integer",
      });
    }

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    if (new Date(event.eventDate) <= new Date()) {
      return res.status(400).json({
        message: "Cannot book tickets for an event that has already started",
      });
    }

    if (ticketCount > event.availableSeats) {
      return res.status(400).json({
        message: "Not enough seats available",
      });
    }

    const totalPrice = event.ticketPrice * ticketCount;

    event.availableSeats -= ticketCount;
    await event.save();

    const booking = await Booking.create({
      user: req.user.id,
      event: event._id,
      ticketCount,
      totalPrice,
      status: "confirmed",
    });

    return res.status(201).json({
      message: "Tickets booked successfully",
      booking,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Get Logged-in User's Bookings
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user.id,
    }).populate("event");

    return res.status(200).json({ bookings });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Cancel Booking
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You can only cancel your own booking",
      });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({
        message: "Booking is already cancelled",
      });
    }

    const event = await Event.findById(booking.event);

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    if (new Date(event.eventDate) <= new Date()) {
      return res.status(400).json({
        message: "Cannot cancel booking after the event has started",
      });
    }

    event.availableSeats += booking.ticketCount;
    await event.save();

    booking.status = "cancelled";
    await booking.save();

    return res.status(200).json({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
