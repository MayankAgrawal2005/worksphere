
import { describe, expect, it, vi } from "vitest";
import request from "supertest";

vi.mock("../services/auth.service.js", () => ({
  registerUser: vi.fn(),
  loginUser: vi.fn(),
  getCurrentUser: vi.fn(),
}));

import { registerUser } from "../services/auth.service.js";
import app from "../app.js";

describe("POST /api/auth/register", () => {
  it("returns 400 when required registration fields are missing", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "",
        email: "invalid-email",
        password: "",
        organizationName: "",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");

    expect(registerUser).not.toHaveBeenCalled();
  });
});
