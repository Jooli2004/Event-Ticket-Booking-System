
const request = require("supertest");
const app = require("../app");

describe("User Registration", () => {
  test("should reject registration when required fields are missing", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({});

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe(
      "Name, email and password are required"
    );
  });
});

test("should reject registration with an invalid email", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test User",
      email: "invalid-email",
      password: "Password123",
    });

  expect(response.statusCode).toBe(400);
  expect(response.body.message).toBe(
    "Please provide a valid email address"
  );
});
