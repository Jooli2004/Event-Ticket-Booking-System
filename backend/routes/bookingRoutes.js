
const express = require("express");
const router = express.Router();

const {
  createBooking,
  getMyBookings,
  cancelBooking,
} = require("../controllers/bookingController");

const authMiddleware = require("../middleware/authMiddleware");

// Create a booking
router.post("/", authMiddleware, createBooking);

// Get logged-in user's bookings
router.get("/my-bookings", authMiddleware, getMyBookings);

// Cancel a booking
router.patch("/:id/cancel", authMiddleware, cancelBooking);

module.exports = router;
