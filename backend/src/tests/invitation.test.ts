
import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../app.js";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { vi } from "vitest";

vi.mock("../services/invitation.service.js", () => ({
  createInvitation: vi.fn(),
}));

import { createInvitation } from "../services/invitation.service.js";
describe("POST /api/invitations", () => {
  it("returns 401 when an unauthenticated user sends an invitation", async () => {
    const response = await request(app)
      .post("/api/invitations")
      .send({
        email: "member@example.com",
        organizationId: "00000000-0000-4000-8000-000000000001",
        role: "MEMBER",
      });

    expect(response.status).toBe(401);
  });
});


it("returns 201 when invitation is created successfully", async () => {
  const expiresAt = new Date("2027-01-10T10:00:00.000Z");

  vi.mocked(createInvitation).mockResolvedValue({
    invitation: {
      id: "invitation-123",
      email: "newmember@example.com",
      role: "MEMBER",
      status: "PENDING",
      expiresAt,
      organization: {
        name: "Test Organization",
      },
    },
    invitationUrl:
      "http://localhost:3000/accept-invitation?token=test-token",
  } as Awaited<ReturnType<typeof createInvitation>>);

  const token = jwt.sign(
    {
      userId: "owner-user-123",
      email: "owner@example.com",
    },
    env.JWT_SECRET,
    { expiresIn: "5m" }
  );

  const response = await request(app)
    .post("/api/invitations")
    .set("Cookie", `accessToken=${token}`)
    .send({
      email: "newmember@example.com",
      organizationId: "00000000-0000-4000-8000-000000000001",
      role: "MEMBER",
    });

  expect(response.status).toBe(201);
  expect(response.body.success).toBe(true);
  expect(response.body.message).toBe(
    "Invitation created successfully"
  );
  expect(response.body.data.invitation.email).toBe(
    "newmember@example.com"
  );
  expect(response.body.data.invitation.role).toBe("MEMBER");
  expect(response.body.data.invitationUrl).toContain(
    "accept-invitation"
  );
});






vi.mock("../services/invitation.service.js", () => ({
  createInvitation: vi.fn(),
}));




it("returns 403 when user is not an active organization owner", async () => {
  vi.mocked(createInvitation).mockRejectedValue(
    new Error("You are not an active owner of this organization")
  );

  const token = jwt.sign(
    {
      userId: "test-user-123",
      email: "member@example.com",
    },
    env.JWT_SECRET,
    { expiresIn: "5m" }
  );

  const response = await request(app)
    .post("/api/invitations")
    .set("Cookie", `accessToken=${token}`)
    .send({
      email: "newmember@example.com",
      organizationId: "00000000-0000-4000-8000-000000000001",
      role: "MEMBER",
    });

  expect(response.status).toBe(403);
  expect(response.body.success).toBe(false);
  expect(response.body.message).toBe(
    "You are not an active owner of this organization"
  );
});





it("returns 400 when invitation details are invalid", async () => {
  const token = jwt.sign(
    {
      userId: "owner-user-123",
      email: "owner@example.com",
    },
    env.JWT_SECRET,
    { expiresIn: "5m" }
  );

  const response = await request(app)
    .post("/api/invitations")
    .set("Cookie", `accessToken=${token}`)
    .send({
      email: "invalid-email",
      organizationId: "00000000-0000-4000-8000-000000000001",
      role: "INVALID_ROLE",
    });

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
  expect(response.body.message).toBe("Invalid invitation details");

  expect(createInvitation).not.toHaveBeenCalled();
});
