
import { describe, expect, it, vi } from "vitest";
import request from "supertest";

vi.mock("../services/auth.service.js", () => ({
  registerUser: vi.fn(),
  loginUser: vi.fn(),
  getCurrentUser: vi.fn(),
}));

import { loginUser } from "../services/auth.service.js";
import app from "../app.js";

describe("POST /api/auth/login", () => {
  it("returns 401 when email or password is incorrect", async () => {
    vi.mocked(loginUser).mockRejectedValue(
      new Error("Invalid email or password")
    );

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com",
        password: "WrongPassword123!",
      });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid email or password",
    });
  });
});



it("returns 400 when email format is invalid", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "invalid-email",
      password: "WrongPassword123!",
    });

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
  expect(response.body.message).toBe("Validation failed");
});



it("returns 200 and sets authentication cookie on successful login", async () => {
  vi.mocked(loginUser).mockResolvedValue({
    accessToken: "mock-access-token",
    refreshToken: "mock-refresh-token",
    user: {
      id: "user-123",
      name: "Test User",
      email: "test@example.com",
      platformRole: null,
    },
    memberships: [],
  });

  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "test@example.com",
      password: "CorrectPassword123!",
    });

  expect(response.status).toBe(200);
  expect(response.body.success).toBe(true);
  expect(response.body.message).toBe("Login successful");

 const cookies = response.headers["set-cookie"];

expect(cookies).toBeDefined();
expect(cookies?.[0]).toContain("accessToken=");
});




it("returns a safe 500 response when login service fails unexpectedly", async () => {
  vi.mocked(loginUser).mockRejectedValue(
    new Error("Database connection failed")
  );

  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "test@example.com",
      password: "CorrectPassword123!",
    });

  expect(response.status).toBe(500);
  expect(response.body.success).toBe(false);
  expect(response.body.message).toBe("Something went wrong");

  expect(JSON.stringify(response.body)).not.toContain(
    "Database connection failed"
  );
});
