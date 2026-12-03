
import type { Request, Response, NextFunction } from "express";
import type { OrganizationRole } from "../generated/prisma/client.js";

import prisma from "../lib/prisma.js";

// 1. Platform Admin authorization
export const authorizePlatformAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;

    // Check authentication
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Verify Platform Admin from database
    const user = await prisma.user.findFirst({
      where: {
        id: userId,
        platformRole: "PLATFORM_ADMIN",
        status: "ACTIVE",
      },
      select: {
        id: true,
      },
    });

    // Reject users without Platform Admin permission
    if (!user) {
      return res.status(403).json({
        success: false,
        message: "Platform administrator permission required",
      });
    }

    return next();
  } catch (error) {
    console.error("Platform authorization failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify platform permissions",
    });
  }
};

// 2. Organization-level role authorization
export const authorizeOrganizationRole = (
  allowedRoles: OrganizationRole[]
) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.userId;
      const organizationId = req.params.organizationId;

      // Check authentication
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const UUID_REGEX =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

      // Validate organization ID
      if (
        typeof organizationId !== "string" ||
        !UUID_REGEX.test(organizationId.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Valid organization ID is required",
        });
      }

      // Verify user's role in the requested active organization
      const membership =
        await prisma.organizationMembership.findFirst({
          where: {
            userId: userId,
            organizationId: organizationId,
            role: {
              in: allowedRoles,
            },
            status: "ACTIVE",
            user: {
              status: "ACTIVE",
            },
            organization: {
              status: "ACTIVE",
            },
          },
          select: {
            id: true,
          },
        });

      // Reject users without the required organization role
      if (!membership) {
        return res.status(403).json({
          success: false,
          message:
            "You do not have permission to access this organization",
        });
      }

      return next();
    } catch (error) {
      console.error("Organization authorization failed:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to verify organization permissions",
      });
    }
  };
};

