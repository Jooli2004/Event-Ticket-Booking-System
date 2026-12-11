
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../app");

const Booking = require("../models/Booking");
const Event = require("../models/Event");

jest.mock("../models/Booking");
jest.mock("../models/Event");

jest.mock("../middleware/authMiddleware", () => (req, res, next) => {
  req.user = {
    id: "507f1f77bcf86cd799439011",
    role: "user",
  };
  next();
});

describe("Booking Controller", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should reject booking when ticket count is missing", async () => {
    const response = await request(app)
      .post("/api/bookings")
      .send({});

    expect(response.statusCode).toBe(400);
  });

  test("should reject booking when ticket count is not a positive integer", async () => {
    const response = await request(app)
      .post("/api/bookings")
      .send({ ticketCount: 0 });

    expect(response.statusCode).toBe(400);
  });

  test("should reject booking when event does not exist", async () => {
    Event.findById.mockResolvedValue(null);

    const response = await request(app)
      .post("/api/bookings")
      .send({
        eventId: "507f1f77bcf86cd799439012",
        ticketCount: 2,
      });

    expect(response.statusCode).toBe(404);
  });

  test("should reject booking when requested tickets exceed available seats", async () => {
    Event.findById.mockResolvedValue({
      _id: new mongoose.Types.ObjectId(),
      eventDate: new Date("2027-06-15"),
      ticketPrice: 500,
      availableSeats: 1,
    });

    const response = await request(app)
      .post("/api/bookings")
      .send({
        eventId: "507f1f77bcf86cd799439012",
        ticketCount: 2,
      });

    expect(response.statusCode).toBe(400);
  });

  test("should reject cancellation when booking does not exist", async () => {
    Booking.findById.mockResolvedValue(null);

    const response = await request(app)
      .patch("/api/bookings/507f1f77bcf86cd799439012/cancel");

    expect(response.statusCode).toBe(404);
  });

  test("should reject cancellation when booking is already cancelled", async () => {
    Booking.findById.mockResolvedValue({
      user: "507f1f77bcf86cd799439011",
      status: "cancelled",
    });

    const response = await request(app)
      .patch("/api/bookings/507f1f77bcf86cd799439012/cancel");

    expect(response.statusCode).toBe(400);
  });
});
