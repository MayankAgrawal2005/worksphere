import type { Request, Response, NextFunction } from "express";
import { parsePagination } from "../lib/pagination.js";
import { AppError } from "../lib/app-error.js";
import {
  addProjectMemberSchema,
  createMilestoneSchema,
  createProjectSchema,
  updateMilestoneSchema,
  updateProjectSchema,
} from "../validations/project.validation.js";
import {
  addProjectMember,
  createMilestone,
  createProject,
  deleteMilestone,
  deleteProject,
  getProjectById,
  listMilestones,
  listProjects,
  removeProjectMember,
  updateMilestone,
  updateProject,
} from "../services/project.service.js";
import type { ProjectStatus } from "../generated/prisma/client.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const VALID_PROJECT_STATUSES = new Set<ProjectStatus>([
  "ACTIVE",
  "ON_HOLD",
  "COMPLETED",
  "ARCHIVED",
]);

export const listProjectsController = async (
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

    const { page, limit, skip } = parsePagination(
      req.query as Record<string, unknown>
    );
    const rawStatus = req.query.status;
    const status =
      typeof rawStatus === "string" &&
      VALID_PROJECT_STATUSES.has(rawStatus as ProjectStatus)
        ? (rawStatus as ProjectStatus)
        : undefined;
    const search =
      typeof req.query.search === "string" && req.query.search.trim()
        ? req.query.search.trim()
        : undefined;

    const result = await listProjects({
      organizationId,
      userId,
      page,
      limit,
      skip,
      status,
      search,
    });

    return res.status(200).json({
      success: true,
      message: "Projects fetched successfully",
      data: result.projects,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getProjectByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, projectId } = req.params;
    const userId = req.user?.userId;
    if (
      typeof organizationId !== "string" ||
      typeof projectId !== "string" ||
      !UUID_REGEX.test(projectId) ||
      !userId
    ) {
      throw new AppError(400, "Valid project ID is required");
    }

    const project = await getProjectById({
      organizationId,
      projectId,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Project fetched successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

export const createProjectController = async (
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

    const data = createProjectSchema.parse(req.body);
    const project = await createProject({
      organizationId,
      userId,
      name: data.name,
      description: data.description,
      teamId: data.teamId,
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProjectController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, projectId } = req.params;
    const userId = req.user?.userId;
    if (
      typeof organizationId !== "string" ||
      typeof projectId !== "string" ||
      !UUID_REGEX.test(projectId) ||
      !userId
    ) {
      throw new AppError(400, "Valid project ID is required");
    }

    const data = updateProjectSchema.parse(req.body);
    const project = await updateProject({
      organizationId,
      projectId,
      userId,
      name: data.name,
      description: data.description,
      status: data.status,
      teamId: data.teamId,
    });

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProjectController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, projectId } = req.params;
    if (
      typeof organizationId !== "string" ||
      typeof projectId !== "string" ||
      !UUID_REGEX.test(projectId)
    ) {
      throw new AppError(400, "Valid project ID is required");
    }

    const result = await deleteProject(organizationId, projectId);

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const addProjectMemberController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, projectId } = req.params;
    const userId = req.user?.userId;
    if (
      typeof organizationId !== "string" ||
      typeof projectId !== "string" ||
      !UUID_REGEX.test(projectId) ||
      !userId
    ) {
      throw new AppError(400, "Valid project ID is required");
    }

    const data = addProjectMemberSchema.parse(req.body);
    const project = await addProjectMember({
      organizationId,
      projectId,
      userId,
      membershipId: data.membershipId,
      projectRole: data.projectRole,
    });

    return res.status(201).json({
      success: true,
      message: "Member assigned to project successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

export const removeProjectMemberController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, projectId, membershipId } = req.params;
    const userId = req.user?.userId;
    if (
      typeof organizationId !== "string" ||
      typeof projectId !== "string" ||
      typeof membershipId !== "string" ||
      !UUID_REGEX.test(projectId) ||
      !UUID_REGEX.test(membershipId) ||
      !userId
    ) {
      throw new AppError(400, "Valid project ID and membership ID are required");
    }

    const project = await removeProjectMember({
      organizationId,
      projectId,
      userId,
      membershipId,
    });

    return res.status(200).json({
      success: true,
      message: "Member removed from project successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

export const listMilestonesController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, projectId } = req.params;
    const userId = req.user?.userId;
    if (
      typeof organizationId !== "string" ||
      typeof projectId !== "string" ||
      !UUID_REGEX.test(projectId) ||
      !userId
    ) {
      throw new AppError(400, "Valid project ID is required");
    }

    const milestones = await listMilestones({
      organizationId,
      projectId,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Milestones fetched successfully",
      data: milestones,
    });
  } catch (error) {
    next(error);
  }
};

export const createMilestoneController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, projectId } = req.params;
    const userId = req.user?.userId;
    if (
      typeof organizationId !== "string" ||
      typeof projectId !== "string" ||
      !UUID_REGEX.test(projectId) ||
      !userId
    ) {
      throw new AppError(400, "Valid project ID is required");
    }

    const data = createMilestoneSchema.parse(req.body);
    const milestone = await createMilestone({
      organizationId,
      projectId,
      userId,
      title: data.title,
      description: data.description,
      dueDate: data.dueDate,
    });

    return res.status(201).json({
      success: true,
      message: "Milestone created successfully",
      data: milestone,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMilestoneController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, projectId, milestoneId } = req.params;
    const userId = req.user?.userId;
    if (
      typeof organizationId !== "string" ||
      typeof projectId !== "string" ||
      typeof milestoneId !== "string" ||
      !UUID_REGEX.test(projectId) ||
      !UUID_REGEX.test(milestoneId) ||
      !userId
    ) {
      throw new AppError(400, "Valid milestone ID is required");
    }

    const data = updateMilestoneSchema.parse(req.body);
    const milestone = await updateMilestone({
      organizationId,
      projectId,
      milestoneId,
      userId,
      title: data.title,
      description: data.description,
      dueDate: data.dueDate,
      status: data.status,
    });

    return res.status(200).json({
      success: true,
      message: "Milestone updated successfully",
      data: milestone,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMilestoneController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { organizationId, projectId, milestoneId } = req.params;
    const userId = req.user?.userId;
    if (
      typeof organizationId !== "string" ||
      typeof projectId !== "string" ||
      typeof milestoneId !== "string" ||
      !UUID_REGEX.test(projectId) ||
      !UUID_REGEX.test(milestoneId) ||
      !userId
    ) {
      throw new AppError(400, "Valid milestone ID is required");
    }

    const result = await deleteMilestone({
      organizationId,
      projectId,
      milestoneId,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Milestone deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
