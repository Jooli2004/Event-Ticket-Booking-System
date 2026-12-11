
const express = require("express");
const router = express.Router();

const {
  createEvent,
  getUpcomingEvents,
  updateEvent,
  deleteEvent,
  addSeats,
} = require("../controllers/eventController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Get upcoming events
router.get("/", getUpcomingEvents);

// Create event
router.post("/", authMiddleware, adminMiddleware, createEvent);

// Update event
router.put("/:id", authMiddleware, adminMiddleware, updateEvent);

// Delete event
router.delete("/:id", authMiddleware, adminMiddleware, deleteEvent);

// Add more seats
router.patch("/:id/add-seats", authMiddleware, adminMiddleware, addSeats);

module.exports = router;
