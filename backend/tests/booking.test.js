
const mongoose = require("mongoose");
const Booking = require("../models/Booking");

describe("Booking Model", () => {
  test("should create a booking with valid details", () => {
    const booking = new Booking({
      user: new mongoose.Types.ObjectId(),
      event: new mongoose.Types.ObjectId(),
      ticketCount: 2,
      totalPrice: 1000,
      bookingDate: new Date(),
      status: "confirmed",
    });

    expect(booking.ticketCount).toBe(2);
    expect(booking.totalPrice).toBe(1000);
    expect(booking.status).toBe("confirmed");
  });

  test("should set booking status to confirmed by default", () => {
    const booking = new Booking({
      user: new mongoose.Types.ObjectId(),
      event: new mongoose.Types.ObjectId(),
      ticketCount: 1,
      totalPrice: 500,
    });

    expect(booking.status).toBe("confirmed");
  });

  test("should reject a booking with zero tickets", async () => {
    const booking = new Booking({
      user: new mongoose.Types.ObjectId(),
      event: new mongoose.Types.ObjectId(),
      ticketCount: 0,
      totalPrice: 500,
    });

    await expect(booking.validate()).rejects.toMatchObject({
      name: "ValidationError",
    });
  });

  test("should reject a booking with negative ticket count", async () => {
    const booking = new Booking({
      user: new mongoose.Types.ObjectId(),
      event: new mongoose.Types.ObjectId(),
      ticketCount: -1,
      totalPrice: 500,
    });

    await expect(booking.validate()).rejects.toMatchObject({
      name: "ValidationError",
    });
  });

  test("should reject a booking with negative total price", async () => {
    const booking = new Booking({
      user: new mongoose.Types.ObjectId(),
      event: new mongoose.Types.ObjectId(),
      ticketCount: 1,
      totalPrice: -500,
    });

    await expect(booking.validate()).rejects.toMatchObject({
      name: "ValidationError",
    });
  });
});
