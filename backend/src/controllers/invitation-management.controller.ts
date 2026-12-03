import type { Request, Response, NextFunction } from "express";
import { parsePagination } from "../lib/pagination.js";
import { AppError } from "../lib/app-error.js";
import {
  listOrganizationInvitations,
  revokeOrganizationInvitation,
} from "../services/invitation-management.service.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const getOrganizationInvitationsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = req.params.organizationId;
    if (typeof organizationId !== "string") {
      throw new AppError(400, "Valid organization ID is required");
    }

    const { page, limit, skip } = parsePagination(
      req.query as Record<string, unknown>
    );

    const result = await listOrganizationInvitations(
      organizationId,
      page,
      limit,
      skip
    );

    return res.status(200).json({
      success: true,
      message: "Invitations fetched successfully",
      data: result.invitations,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const revokeOrganizationInvitationController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, invitationId } = req.params;

    if (
      typeof organizationId !== "string" ||
      typeof invitationId !== "string" ||
      !UUID_REGEX.test(invitationId)
    ) {
      throw new AppError(400, "Valid invitation ID is required");
    }

    const invitation = await revokeOrganizationInvitation(
      organizationId,
      invitationId
    );

    return res.status(200).json({
      success: true,
      message: "Invitation revoked successfully",
      data: invitation,
    });
  } catch (error) {
    next(error);
  }
};
