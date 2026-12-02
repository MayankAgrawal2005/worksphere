
import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("GET /api/auth/me", () => {
  it("returns 401 when user is not authenticated", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.status).toBe(401);
  });
});


describe("POST /api/auth/logout", () => {
  it("clears the authentication cookie on logout", async () => {
    const response = await request(app)
      .post("/api/auth/logout");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Logout successful");

    const cookies = response.headers["set-cookie"];

    expect(cookies).toBeDefined();
    expect(cookies?.[0]).toContain("accessToken=");
    expect(cookies?.[0]).toContain("Expires=");
  });
});
