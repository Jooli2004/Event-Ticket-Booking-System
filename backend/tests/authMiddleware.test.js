
const jwt = require("jsonwebtoken");
const authMiddleware = require("../middleware/authMiddleware");

jest.mock("jsonwebtoken", () => ({
  verify: jest.fn(),
}));

describe("Authentication Middleware", () => {
  test("should reject request when token is missing", () => {
    const req = {
      headers: {},
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    const next = jest.fn();

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Access denied. No token provided.",
    });
    expect(next).not.toHaveBeenCalled();
  });
});

test("should reject an invalid token", () => {
  jwt.verify.mockImplementation(() => {
    throw new Error("Invalid token");
  });

  const req = {
    headers: {
      authorization: "Bearer invalid-token",
    },
  };

  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };

  const next = jest.fn();

  authMiddleware(req, res, next);

  expect(jwt.verify).toHaveBeenCalledWith(
    "invalid-token",
    process.env.JWT_SECRET
  );

  expect(res.status).toHaveBeenCalledWith(401);
  expect(res.json).toHaveBeenCalledWith({
    message: "Invalid or expired token.",
  });

  expect(next).not.toHaveBeenCalled();
});

test("should allow request with a valid token", () => {
  const decodedUser = {
    id: "user123",
    role: "user",
  };

  jwt.verify.mockReturnValue(decodedUser);

  const req = {
    headers: {
      authorization: "Bearer valid-token",
    },
  };

  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };

  const next = jest.fn();

  authMiddleware(req, res, next);

  expect(jwt.verify).toHaveBeenCalledWith(
    "valid-token",
    process.env.JWT_SECRET
  );

  expect(req.user).toEqual(decodedUser);
  expect(next).toHaveBeenCalledTimes(1);
  expect(res.status).not.toHaveBeenCalled();
});
