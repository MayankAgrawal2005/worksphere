import type { Request, Response, NextFunction } from "express";
import { parsePagination } from "../lib/pagination.js";
import { AppError } from "../lib/app-error.js";
import { updateOrganizationStatusSchema } from "../validations/admin.validation.js";
import {
  getPlatformStats,
  listAllOrganizations,
  updateOrganizationStatus,
} from "../services/admin.service.js";
import type { OrganizationStatus } from "../generated/prisma/client.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const getPlatformStatsController = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const stats = await getPlatformStats();

    return res.status(200).json({
      success: true,
      message: "Platform statistics fetched successfully",
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const listOrganizationsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { page, limit, skip } = parsePagination(
      req.query as Record<string, unknown>
    );

    const search =
      typeof req.query.search === "string" && req.query.search.trim()
        ? req.query.search.trim()
        : undefined;

    const rawStatus = req.query.status;
    let status: OrganizationStatus | undefined;
    if (rawStatus === "ACTIVE" || rawStatus === "SUSPENDED") {
      status = rawStatus;
    }

    const result = await listAllOrganizations(
      page,
      limit,
      skip,
      search,
      status
    );

    return res.status(200).json({
      success: true,
      message: "Organizations fetched successfully",
      data: result.organizations,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrganizationStatusController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const orgId = req.params.orgId;
    if (typeof orgId !== "string" || !UUID_REGEX.test(orgId)) {
      throw new AppError(400, "Valid organization ID is required");
    }

    const { status } = updateOrganizationStatusSchema.parse(req.body);
    const updated = await updateOrganizationStatus(orgId, status);

    return res.status(200).json({
      success: true,
      message: `Organization ${status === "SUSPENDED" ? "suspended" : "reactivated"} successfully`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
