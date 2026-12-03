import type { Request, Response, NextFunction } from "express";
import { parsePagination } from "../lib/pagination.js";
import { AppError } from "../lib/app-error.js";
import {
  updateMemberRoleSchema,
  updateMemberStatusSchema,
} from "../validations/member.validation.js";
import {
  getOrganizationOverview,
  listOrganizationMembers,
  updateOrganizationMemberRole,
  updateOrganizationMemberStatus,
} from "../services/member.service.js";
import type {
  MembershipStatus,
  OrganizationRole,
} from "../generated/prisma/client.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const VALID_ROLES = new Set<OrganizationRole>([
  "ORG_OWNER",
  "PROJECT_MANAGER",
  "MEMBER",
  "AUDITOR",
]);

const VALID_STATUSES = new Set<MembershipStatus>([
  "ACTIVE",
  "SUSPENDED",
  "REMOVED",
]);

export const getOrganizationOverviewController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = req.params.organizationId;
    if (typeof organizationId !== "string") {
      throw new AppError(400, "Valid organization ID is required");
    }

    const overview = await getOrganizationOverview(organizationId);

    return res.status(200).json({
      success: true,
      message: "Organization overview fetched successfully",
      data: overview,
    });
  } catch (error) {
    next(error);
  }
};

export const listMembersController = async (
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

    const rawRole = req.query.role;
    const role =
      typeof rawRole === "string" && VALID_ROLES.has(rawRole as OrganizationRole)
        ? (rawRole as OrganizationRole)
        : undefined;

    const rawStatus = req.query.status;
    const status =
      typeof rawStatus === "string" &&
      VALID_STATUSES.has(rawStatus as MembershipStatus)
        ? (rawStatus as MembershipStatus)
        : undefined;

    const search =
      typeof req.query.search === "string" && req.query.search.trim()
        ? req.query.search.trim()
        : undefined;

    const result = await listOrganizationMembers({
      organizationId,
      page,
      limit,
      skip,
      role,
      status,
      search,
    });

    return res.status(200).json({
      success: true,
      message: "Organization members fetched successfully",
      data: result.members,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMemberRoleController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, membershipId } = req.params;

    const actorUserId = req.user?.userId;
    if (
      typeof organizationId !== "string" ||
      typeof membershipId !== "string" ||
      !UUID_REGEX.test(membershipId) ||
      !actorUserId
    ) {
      throw new AppError(400, "Valid member ID is required");
    }

    const { role } = updateMemberRoleSchema.parse(req.body);
    const updated = await updateOrganizationMemberRole(
      organizationId,
      membershipId,
      role,
      actorUserId
    );

    return res.status(200).json({
      success: true,
      message: "Member role updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMemberStatusController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, membershipId } = req.params;

    const actorUserId = req.user?.userId;
    if (
      typeof organizationId !== "string" ||
      typeof membershipId !== "string" ||
      !UUID_REGEX.test(membershipId) ||
      !actorUserId
    ) {
      throw new AppError(400, "Valid member ID is required");
    }

    const { status } = updateMemberStatusSchema.parse(req.body);
    const updated = await updateOrganizationMemberStatus(
      organizationId,
      membershipId,
      status,
      actorUserId
    );

    return res.status(200).json({
      success: true,
      message: `Member ${status === "SUSPENDED" ? "suspended" : "reactivated"} successfully`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const removeMemberController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, membershipId } = req.params;

    const actorUserId = req.user?.userId;
    if (
      typeof organizationId !== "string" ||
      typeof membershipId !== "string" ||
      !UUID_REGEX.test(membershipId) ||
      !actorUserId
    ) {
      throw new AppError(400, "Valid member ID is required");
    }

    const removed = await updateOrganizationMemberStatus(
      organizationId,
      membershipId,
      "REMOVED",
      actorUserId
    );

    return res.status(200).json({
      success: true,
      message: "Member removed from organization successfully",
      data: removed,
    });
  } catch (error) {
    next(error);
  }
};
