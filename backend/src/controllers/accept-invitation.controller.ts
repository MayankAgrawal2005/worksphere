import type { Request, Response } from "express";
import { ZodError } from "zod";

import {
  verifyInvitation,
  registerAndAcceptInvitation,
  acceptInvitationForExistingUser,
} from "../services/accept-invitation.service.js";
import {
  acceptInvitationSchema,
  registerFromInvitationSchema,
} from "../validations/accept-invitation.validation.js";
import { createSessionTokens } from "../services/token.service.js";
import { setAuthCookies } from "../lib/cookies.js";

export const verifyInvitationController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = acceptInvitationSchema.parse(req.body);
    const invitation = await verifyInvitation(data.token);

    return res.status(200).json({
      success: true,
      message: "Invitation is valid",
      data: {
        email: invitation.email,
        role: invitation.role,
        organization: invitation.organization.name,
        organizationId: invitation.organizationId,
        expiresAt: invitation.expiresAt,
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation details",
        errors: error.issues,
      });
    }

    if (error instanceof Error) {
      if (
        error.message === "Invalid invitation token" ||
        error.message === "This invitation is no longer pending" ||
        error.message === "This invitation has expired" ||
        error.message === "This organization is currently suspended"
      ) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while verifying the invitation",
    });
  }
};

export const registerFromInvitationController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = registerFromInvitationSchema.parse(req.body);
    const result = await registerAndAcceptInvitation(data);

    const { accessToken, refreshToken } = await createSessionTokens(
      result.user.id,
      result.user.email
    );

    setAuthCookies(res, accessToken, refreshToken);

    return res.status(201).json({
      success: true,
      message: "Account created and invitation accepted successfully",
      data: {
        user: {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
        },
        membership: result.membership,
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration details",
        errors: error.issues,
      });
    }

    if (error instanceof Error) {
      if (
        error.message === "Invalid invitation token" ||
        error.message === "This invitation is no longer pending" ||
        error.message === "This invitation has expired" ||
        error.message === "This organization is currently suspended"
      ) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      if (
        error.message === "An account already exists. Please log in." ||
        error.message === "Invitation is no longer available"
      ) {
        return res.status(409).json({
          success: false,
          message: error.message,
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while accepting the invitation",
    });
  }
};

export const acceptInvitationController = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const data = acceptInvitationSchema.parse(req.body);
    const result = await acceptInvitationForExistingUser(
      userId,
      data.token
    );

    return res.status(200).json({
      success: true,
      message: "Invitation accepted successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation details",
        errors: error.issues,
      });
    }

    if (error instanceof Error) {
      if (
        error.message === "Invalid invitation token" ||
        error.message === "This invitation is no longer pending" ||
        error.message === "This invitation has expired" ||
        error.message === "This organization is currently suspended" ||
        error.message === "This invitation belongs to another email address"
      ) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      if (error.message === "User not found or inactive") {
        return res.status(401).json({
          success: false,
          message: error.message,
        });
      }

      if (
        error.message === "You are already a member of this organization" ||
        error.message === "Invitation is no longer available"
      ) {
        return res.status(409).json({
          success: false,
          message: error.message,
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while accepting the invitation",
    });
  }
};
