
jest.mock("../models/User", () => ({
  findOne: jest.fn(),
  create: jest.fn(),
}));

jest.mock("bcryptjs", () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

jest.mock("jsonwebtoken", () => ({
  sign: jest.fn(),
}));

const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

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

  test("should reject an already registered email", async () => {
    User.findOne.mockResolvedValue({
      email: "test@example.com",
    });

    const req = {
      body: {
        name: "Another User",
        email: "test@example.com",
        password: "Password123",
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await registerUser(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      message: "Email is already registered",
    });
  });
});

describe("Login User Controller", () => {
  test("should reject login when user does not exist", async () => {
    User.findOne.mockResolvedValue(null);

    const req = {
      body: {
        email: "unknown@example.com",
        password: "Password123",
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await loginUser(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid email or password",
    });
  });

  test("should reject login with incorrect password", async () => {
    User.findOne.mockResolvedValue({
      _id: "user123",
      name: "Test User",
      email: "test@example.com",
      password: "hashed-password",
      role: "user",
    });

    bcrypt.compare.mockResolvedValue(false);

    const req = {
      body: {
        email: "test@example.com",
        password: "WrongPassword123",
      },
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await loginUser(req, res);

    expect(bcrypt.compare).toHaveBeenCalledWith(
      "WrongPassword123",
      "hashed-password"
    );

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid email or password",
    });
  });

test("should login successfully and generate JWT token", async () => {
  process.env.JWT_SECRET = "test-secret";

  User.findOne.mockResolvedValue({
    _id: "user123",
    name: "Test User",
    email: "test@example.com",
    password: "hashed-password",
    role: "user",
  });

  bcrypt.compare.mockResolvedValue(true);
  jwt.sign.mockReturnValue("test-jwt-token");

  const req = {
    body: {
      email: "test@example.com",
      password: "Password123",
    },
  };

  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };

  await loginUser(req, res);

  expect(jwt.sign).toHaveBeenCalledWith(
    {
      id: "user123",
      role: "user",
    },
    "test-secret",
    { expiresIn: "1d" }
  );

  expect(res.status).toHaveBeenCalledWith(200);

  expect(res.json).toHaveBeenCalledWith({
    message: "Login successful",
    token: "test-jwt-token",
    user: {
      id: "user123",
      name: "Test User",
      email: "test@example.com",
      role: "user",
    },
  });
});

});
