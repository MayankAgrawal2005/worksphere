
import type { Request, Response } from "express";
import { ZodError } from "zod";

import { verifyInvitation } from "../services/accept-invitation.service.js";
import { acceptInvitationSchema } from "../validations/accept-invitation.validation.js";


import {registerAndAcceptInvitation,} from "../services/accept-invitation.service.js";

import {registerFromInvitationSchema,} from "../validations/accept-invitation.validation.js";

import {acceptInvitationForExistingUser,} from "../services/accept-invitation.service.js";

import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const verifyInvitationController = async (
  req: Request,
  res: Response
) => {
  try {
    // 1. Validate the invitation token
    const data = acceptInvitationSchema.parse(req.body);

    // 2. Verify the invitation
    const invitation = await verifyInvitation(data.token);

    // 3. Return invitation details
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
        error.message === "This invitation has expired"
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
    // 1. Validate registration details
    const data = registerFromInvitationSchema.parse(req.body);

   const result = await registerAndAcceptInvitation(data);

// Generate access token
const accessToken = jwt.sign(
  {
    userId: result.user.id,
    email: result.user.email,
  },
  env.JWT_SECRET,
  {
    expiresIn: "45m",
  }
);

// Set authentication cookie
res.cookie("accessToken", accessToken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 45 * 60 * 1000,
  path: "/",
});

// Return successful response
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
    // 4. Handle validation errors
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration details",
        errors: error.issues,
      });
    }

    // 5. Handle known errors
    if (error instanceof Error) {
      if (
        error.message === "Invalid invitation token" ||
        error.message === "This invitation is no longer pending" ||
        error.message === "This invitation has expired"
      ) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      if (
        error.message === "An account already exists. Please log in."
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
    // 1. Get the authenticated user's ID
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // 2. Validate the invitation token
    const data = acceptInvitationSchema.parse(req.body);

    // 3. Accept invitation for the existing user
    const result = await acceptInvitationForExistingUser(
      userId,
      data.token
    );

    // 4. Return successful response
    return res.status(200).json({
      success: true,
      message: "Invitation accepted successfully",
      data: result,
    });
  } catch (error) {
    // 5. Handle validation errors
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation details",
        errors: error.issues,
      });
    }

    // 6. Handle known errors
    if (error instanceof Error) {
      if (
        error.message === "Invalid invitation token" ||
        error.message === "This invitation is no longer pending" ||
        error.message === "This invitation has expired" ||
        error.message === "This invitation belongs to another email address"
      ) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      if (
        error.message === "User not found or inactive"
      ) {
        return res.status(401).json({
          success: false,
          message: error.message,
        });
      }

      if (
        error.message === "You are already a member of this organization"
      ) {
        return res.status(409).json({
          success: false,
          message: error.message,
        });
      }

      if (error.message === "Invitation is no longer available") {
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
