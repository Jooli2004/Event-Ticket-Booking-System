
jest.mock("../models/Event", () => ({
  findOne: jest.fn(),
  find: jest.fn(),
  create: jest.fn(),
}));

const Event = require("../models/Event");

const {
  createEvent,
  getUpcomingEvents,
} = require("../controllers/eventController");

describe("Create Event", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should reject event when required fields are missing", async () => {
    const req = { body: {} };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await createEvent(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "All required fields are needed",
    });
  });

  test("should reject an event with an already registered event code", async () => {
    Event.findOne.mockResolvedValue({
      eventCode: "TECH001",
    });

    const req = {
      body: {
        name: "Tech Conference",
        eventCode: "TECH001",
        description: "Technology conference",
        venue: "Indore",
        category: "Technology",
        eventDate: "2027-06-15",
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 100,
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await createEvent(req, res);

    expect(Event.findOne).toHaveBeenCalledWith({
      eventCode: "TECH001",
    });

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      message: "Event code already exists",
    });
  });

  test("should create a new event successfully", async () => {
    Event.findOne.mockResolvedValue(null);

    Event.create.mockResolvedValue({
      _id: "event123",
      name: "Tech Conference",
      eventCode: "TECH002",
      venue: "Indore",
    });

    const req = {
      body: {
        name: "Tech Conference",
        eventCode: "TECH002",
        description: "Technology conference",
        venue: "Indore",
        category: "Technology",
        eventDate: "2027-06-15",
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 100,
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await createEvent(req, res);

    expect(Event.create).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: "Event created successfully",
      event: expect.any(Object),
    });
  });

  test("should reject an event with a past date", async () => {
    const req = {
      body: {
        name: "Old Conference",
        eventCode: "TECH004",
        description: "Technology conference",
        venue: "Indore",
        category: "Technology",
        eventDate: "2020-01-01",
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 100,
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await createEvent(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Event date cannot be in the past",
    });
  });

  test("should reject an event with a negative ticket price", async () => {
    const req = {
      body: {
        name: "Tech Conference",
        eventCode: "TECH005",
        description: "Technology conference",
        venue: "Indore",
        category: "Technology",
        eventDate: "2027-06-15",
        ticketPrice: -100,
        totalSeats: 100,
        availableSeats: 100,
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await createEvent(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Ticket price cannot be negative",
    });
  });

  test("should reject an event with zero total seats", async () => {
    const req = {
      body: {
        name: "Tech Conference",
        eventCode: "TECH006",
        description: "Technology conference",
        venue: "Indore",
        category: "Technology",
        eventDate: "2027-06-15",
        ticketPrice: 500,
        totalSeats: 0,
        availableSeats: 0,
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await createEvent(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Total seats must be at least 1",
    });
  });

  test("should reject available seats greater than total seats", async () => {
    const req = {
      body: {
        name: "Tech Conference",
        eventCode: "TECH007",
        description: "Technology conference",
        venue: "Indore",
        category: "Technology",
        eventDate: "2027-06-15",
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 150,
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await createEvent(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Available seats cannot exceed total seats",
    });
  });

  test("should reject an invalid event date", async () => {
    const req = {
      body: {
        name: "Tech Conference",
        eventCode: "TECH008",
        description: "Technology conference",
        venue: "Indore",
        category: "Technology",
        eventDate: "invalid-date",
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 100,
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await createEvent(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Please provide a valid event date",
    });
  });

  test("should reject event code containing spaces", async () => {
    const req = {
      body: {
        name: "Tech Conference",
        eventCode: "TECH 009",
        description: "Technology conference",
        venue: "Indore",
        category: "Technology",
        eventDate: "2027-06-15",
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 100,
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await createEvent(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Event code cannot contain spaces",
    });
  });
});

describe("Get Upcoming Events", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should return upcoming events", async () => {
    const upcomingEvents = [
      {
        _id: "event123",
        name: "Tech Conference",
        eventCode: "TECH010",
        venue: "Indore",
      },
    ];

    Event.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue(upcomingEvents),
    });

    const req = {};

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await getUpcomingEvents(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      events: upcomingEvents,
    });
  });

  test("should filter upcoming events by name, venue, category and price", async () => {
    const filteredEvents = [
      {
        _id: "event456",
        name: "Java Conference",
        venue: "Raipur",
        category: "Technology",
        ticketPrice: 500,
      },
    ];

    Event.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue(filteredEvents),
    });

    const req = {
      query: {
        name: "Java",
        venue: "Raipur",
        category: "Technology",
        minPrice: "100",
        maxPrice: "1000",
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await getUpcomingEvents(req, res);

    expect(Event.find).toHaveBeenCalledWith(
      expect.objectContaining({
        name: { $regex: "Java", $options: "i" },
        venue: { $regex: "Raipur", $options: "i" },
        category: { $regex: "Technology", $options: "i" },
        ticketPrice: {
          $gte: 100,
          $lte: 1000,
        },
      })
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      events: filteredEvents,
    });
  });
});
