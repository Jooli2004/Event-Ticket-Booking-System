
const Event = require("../models/Event");

describe("Event Model", () => {
  test("should create an event with valid details", () => {
    const event = new Event({
      name: "Tech Conference",
      eventCode: "TECH001",
      description: "Technology conference",
      venue: "Indore",
      category: "Technology",
      eventDate: new Date("2027-06-15"),
      ticketPrice: 500,
      totalSeats: 100,
      availableSeats: 100,
    });

    expect(event.name).toBe("Tech Conference");
    expect(event.eventCode).toBe("TECH001");
    expect(event.venue).toBe("Indore");
    expect(event.ticketPrice).toBe(500);
    expect(event.totalSeats).toBe(100);
    expect(event.availableSeats).toBe(100);
  });

  test("should require important event fields", async () => {
    const event = new Event({});

    await expect(event.validate()).rejects.toMatchObject({
      name: "ValidationError",
    });
  });
  test("should reject an event with negative ticket price", async () => {
  const event = new Event({
    name: "Tech Conference",
    eventCode: "TECH002",
    description: "Technology conference",
    venue: "Indore",
    category: "Technology",
    eventDate: new Date("2027-06-15"),
    ticketPrice: -100,
    totalSeats: 100,
    availableSeats: 100,
  });

  await expect(event.validate()).rejects.toMatchObject({
    name: "ValidationError",
  });
});

test("should reject an event with zero total seats", async () => {
  const event = new Event({
    name: "Tech Conference",
    eventCode: "TECH003",
    description: "Technology conference",
    venue: "Indore",
    category: "Technology",
    eventDate: new Date("2027-06-15"),
    ticketPrice: 500,
    totalSeats: 0,
    availableSeats: 0,
  });

  await expect(event.validate()).rejects.toMatchObject({
    name: "ValidationError",
  });
});
});
