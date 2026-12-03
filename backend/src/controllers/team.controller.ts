import type { Request, Response, NextFunction } from "express";
import { parsePagination } from "../lib/pagination.js";
import { AppError } from "../lib/app-error.js";
import {
  addTeamMemberSchema,
  createTeamSchema,
  updateTeamSchema,
} from "../validations/team.validation.js";
import {
  addMemberToTeam,
  createTeam,
  deleteTeam,
  listTeams,
  removeMemberFromTeam,
  updateTeam,
} from "../services/team.service.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const listTeamsController = async (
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
    const search =
      typeof req.query.search === "string" && req.query.search.trim()
        ? req.query.search.trim()
        : undefined;

    const result = await listTeams({
      organizationId,
      page,
      limit,
      skip,
      search,
    });

    return res.status(200).json({
      success: true,
      message: "Teams fetched successfully",
      data: result.teams,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const createTeamController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = req.params.organizationId;
    const userId = req.user?.userId;

    if (typeof organizationId !== "string" || !userId) {
      throw new AppError(400, "Invalid request context");
    }

    const data = createTeamSchema.parse(req.body);
    const team = await createTeam({
      organizationId,
      createdById: userId,
      name: data.name,
      description: data.description,
    });

    return res.status(201).json({
      success: true,
      message: "Team created successfully",
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTeamController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, teamId } = req.params;
    if (
      typeof organizationId !== "string" ||
      typeof teamId !== "string" ||
      !UUID_REGEX.test(teamId)
    ) {
      throw new AppError(400, "Valid team ID is required");
    }

    const data = updateTeamSchema.parse(req.body);
    const team = await updateTeam({
      organizationId,
      teamId,
      name: data.name,
      description: data.description,
    });

    return res.status(200).json({
      success: true,
      message: "Team updated successfully",
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTeamController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, teamId } = req.params;
    if (
      typeof organizationId !== "string" ||
      typeof teamId !== "string" ||
      !UUID_REGEX.test(teamId)
    ) {
      throw new AppError(400, "Valid team ID is required");
    }

    const result = await deleteTeam(organizationId, teamId);

    return res.status(200).json({
      success: true,
      message: "Team deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const addTeamMemberController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, teamId } = req.params;
    if (
      typeof organizationId !== "string" ||
      typeof teamId !== "string" ||
      !UUID_REGEX.test(teamId)
    ) {
      throw new AppError(400, "Valid team ID is required");
    }

    const { membershipId } = addTeamMemberSchema.parse(req.body);
    const team = await addMemberToTeam({
      organizationId,
      teamId,
      membershipId,
    });

    return res.status(201).json({
      success: true,
      message: "Member added to team successfully",
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

export const removeTeamMemberController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, teamId, membershipId } = req.params;
    if (
      typeof organizationId !== "string" ||
      typeof teamId !== "string" ||
      typeof membershipId !== "string" ||
      !UUID_REGEX.test(teamId) ||
      !UUID_REGEX.test(membershipId)
    ) {
      throw new AppError(400, "Valid team ID and membership ID are required");
    }

    const team = await removeMemberFromTeam({
      organizationId,
      teamId,
      membershipId,
    });

    return res.status(200).json({
      success: true,
      message: "Member removed from team successfully",
      data: team,
    });
  } catch (error) {
    next(error);
  }
};
