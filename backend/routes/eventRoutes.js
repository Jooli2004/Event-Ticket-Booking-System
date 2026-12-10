
const express = require("express");
const router = express.Router();

const {
  createEvent,
  getUpcomingEvents,
} = require("../controllers/eventController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Get upcoming events (Public)
router.get("/", getUpcomingEvents);

// Create event (Admin only)
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  createEvent
);

module.exports = router;
