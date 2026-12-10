
const User = require("../models/User");

describe("User Model", () => {
  test("should assign user role by default", () => {
    const user = new User({
      name: "Test User",
      email: "TEST@example.com",
      password: "hashed-password",
    });

    expect(user.role).toBe("user");
  });

  test("should convert email to lowercase", () => {
    const user = new User({
      name: "Test User",
      email: "TEST@example.com",
      password: "hashed-password",
    });

    expect(user.email).toBe("test@example.com");
  });

  test("should require name, email and password", async () => {
    const user = new User({});

    await expect(user.validate()).rejects.toMatchObject({
      name: "ValidationError",
    });
  });
});
