
jest.mock("../models/Event", () => ({
  findOne: jest.fn(),
  find: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
}));

jest.mock("../models/Booking", () => ({
  countDocuments: jest.fn(),
}));

const Event = require("../models/Event");
const Booking = require("../models/Booking");

const {
  createEvent,
  getUpcomingEvents,
  updateEvent,
  deleteEvent,
  addSeats,
} = require("../controllers/eventController");

// CREATE EVENT TESTS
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
      message: "Ticket price must be a valid non-negative number",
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

// GET UPCOMING EVENTS TESTS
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

  test("should return upcoming events when price filters are empty", async () => {
    const upcomingEvents = [
      {
        _id: "event789",
        name: "Tech Conference 2027",
        ticketPrice: 500,
      },
    ];

    Event.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue(upcomingEvents),
    });

    const req = {
      query: {
        name: "",
        venue: "",
        category: "",
        date: "",
        minPrice: "",
        maxPrice: "",
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await getUpcomingEvents(req, res);

    const appliedFilters = Event.find.mock.calls[0][0];

    expect(appliedFilters).not.toHaveProperty("ticketPrice");

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      events: upcomingEvents,
    });
  });
});

// UPDATE EVENT TESTS
describe("Update Event", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should update an existing event successfully", async () => {
    const updatedEvent = {
      _id: "event123",
      name: "Updated Tech Conference",
      eventCode: "TECH123",
      description: "Updated conference",
      venue: "Bhopal",
      category: "Technology",
      eventDate: new Date("2027-06-15"),
      ticketPrice: 700,
      totalSeats: 100,
      availableSeats: 100,
      save: jest.fn(),
    };

    updatedEvent.save.mockResolvedValue(updatedEvent);

    Event.findById.mockResolvedValue(updatedEvent);
    Event.findOne.mockResolvedValue(null);

    const req = {
      params: { id: "event123" },
      body: {
        name: "Updated Tech Conference",
        eventCode: "TECH123",
        description: "Updated conference",
        venue: "Bhopal",
        category: "Technology",
        eventDate: "2027-06-15",
        ticketPrice: 700,
        totalSeats: 100,
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await updateEvent(req, res);

    expect(Event.findById).toHaveBeenCalledWith("event123");
    expect(updatedEvent.save).toHaveBeenCalled();

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Event updated successfully",
      event: updatedEvent,
    });
  });
});

// DELETE EVENT TESTS
describe("Delete Event", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should reject deletion when booking records exist", async () => {
    const existingEvent = {
      _id: "event123",
      name: "Tech Conference",
    };

    Event.findById.mockResolvedValue(existingEvent);
    Booking.countDocuments.mockResolvedValue(1);

    const req = {
      params: { id: "event123" },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await deleteEvent(req, res);

    expect(Event.findById).toHaveBeenCalledWith("event123");
    expect(Booking.countDocuments).toHaveBeenCalledWith({
      event: "event123",
    });

    expect(Event.findByIdAndDelete).not.toHaveBeenCalled();

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      message: "This event cannot be deleted because booking records exist.",
    });
  });

  test("should delete an event when no booking records exist", async () => {
    const existingEvent = {
      _id: "event123",
      name: "Tech Conference",
    };

    const deletedEvent = {
      _id: "event123",
      name: "Tech Conference",
    };

    Event.findById.mockResolvedValue(existingEvent);
    Booking.countDocuments.mockResolvedValue(0);
    Event.findByIdAndDelete.mockResolvedValue(deletedEvent);

    const req = {
      params: { id: "event123" },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await deleteEvent(req, res);

    expect(Event.findById).toHaveBeenCalledWith("event123");
    expect(Booking.countDocuments).toHaveBeenCalledWith({
      event: "event123",
    });
    expect(Event.findByIdAndDelete).toHaveBeenCalledWith("event123");

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Event deleted successfully",
      event: deletedEvent,
    });
  });

  test("should return 404 when the event does not exist", async () => {
    Event.findById.mockResolvedValue(null);

    const req = {
      params: { id: "unknown123" },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await deleteEvent(req, res);

    expect(Event.findById).toHaveBeenCalledWith("unknown123");
    expect(Booking.countDocuments).not.toHaveBeenCalled();
    expect(Event.findByIdAndDelete).not.toHaveBeenCalled();

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: "Event not found",
    });
  });
});

// ADD SEATS TESTS
describe("Add Seats", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should add seats to an existing event successfully", async () => {
    const updatedEvent = {
      _id: "event123",
      name: "Tech Conference",
      totalSeats: 150,
      availableSeats: 150,
    };

    Event.findByIdAndUpdate.mockResolvedValue(updatedEvent);

    const req = {
      params: { id: "event123" },
      body: {
        additionalSeats: 50,
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await addSeats(req, res);

    expect(Event.findByIdAndUpdate).toHaveBeenCalledWith(
      "event123",
      {
        $inc: {
          totalSeats: 50,
          availableSeats: 50,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Seats added successfully",
      event: updatedEvent,
    });
  });
});
