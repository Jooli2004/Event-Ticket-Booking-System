
jest.mock("../models/User", () => ({
  findOne: jest.fn(),
  create: jest.fn(),
}));

jest.mock("bcryptjs", () => ({
  hash: jest.fn(),
}));

const User = require("../models/User");
const bcrypt = require("bcryptjs");
const { registerUser } = require("../controllers/authController");

describe("Register User Controller", () => {
  test("should register a user with a hashed password", async () => {
    User.findOne.mockResolvedValue(null);
    bcrypt.hash.mockResolvedValue("hashed-password");

    User.create.mockResolvedValue({
      _id: "user123",
      name: "Test User",
      email: "test@example.com",
      role: "user",
    });

    const req = {
      body: {
        name: "Test User",
        email: "test@example.com",
        password: "Password123",
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await registerUser(req, res);

    expect(bcrypt.hash).toHaveBeenCalledWith("Password123", 10);
    expect(User.create).toHaveBeenCalledWith({
      name: "Test User",
      email: "test@example.com",
      password: "hashed-password",
    });
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
