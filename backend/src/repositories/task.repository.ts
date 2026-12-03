import prisma from "../lib/prisma.js";
import type {
  Prisma,
  TaskPriority,
  TaskStatus,
} from "../generated/prisma/client.js";

export const taskSelect = {
  id: true,
  organizationId: true,
  projectId: true,
  milestoneId: true,
  title: true,
  description: true,
  status: true,
  priority: true,
  assigneeMembershipId: true,
  createdById: true,
  dueDate: true,
  version: true,
  createdAt: true,
  updatedAt: true,
  project: {
    select: {
      id: true,
      name: true,
    },
  },
  milestone: {
    select: {
      id: true,
      title: true,
      status: true,
    },
  },
  assignee: {
    select: {
      id: true,
      role: true,
      status: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  },
  createdBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  subtasks: {
    orderBy: [{ position: "asc" as const }, { createdAt: "asc" as const }],
    select: {
      id: true,
      taskId: true,
      title: true,
      isCompleted: true,
      position: true,
      createdAt: true,
      updatedAt: true,
    },
  },
  comments: {
    orderBy: { createdAt: "asc" as const },
    select: {
      id: true,
      taskId: true,
      authorMembershipId: true,
      body: true,
      createdAt: true,
      updatedAt: true,
      author: {
        select: {
          id: true,
          role: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  },
  attachments: {
    orderBy: { createdAt: "desc" as const },
    select: {
      id: true,
      taskId: true,
      fileName: true,
      mimeType: true,
      sizeBytes: true,
      createdAt: true,
      uploadedBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  },
};

export const findTasksInProject = async (params: {
  organizationId: string;
  projectId: string;
  skip: number;
  take: number;
  status?: TaskStatus | undefined;
  priority?: TaskPriority | undefined;
  assigneeMembershipId?: string | undefined;
  search?: string | undefined;
}) => {
  const where: Prisma.TaskWhereInput = {
    organizationId: params.organizationId,
    projectId: params.projectId,
    ...(params.status ? { status: params.status } : {}),
    ...(params.priority ? { priority: params.priority } : {}),
    ...(params.assigneeMembershipId
      ? { assigneeMembershipId: params.assigneeMembershipId }
      : {}),
    ...(params.search
      ? {
          title: {
            contains: params.search,
            mode: "insensitive",
          },
        }
      : {}),
  };

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      skip: params.skip,
      take: params.take,
      select: taskSelect,
    }),
    prisma.task.count({ where }),
  ]);

  return { tasks, total };
};

export const findMyTasksInOrg = async (params: {
  organizationId: string;
  membershipId: string;
  skip: number;
  take: number;
  status?: TaskStatus | undefined;
  priority?: TaskPriority | undefined;
}) => {
  const where: Prisma.TaskWhereInput = {
    organizationId: params.organizationId,
    assigneeMembershipId: params.membershipId,
    ...(params.status ? { status: params.status } : {}),
    ...(params.priority ? { priority: params.priority } : {}),
  };

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
      skip: params.skip,
      take: params.take,
      select: taskSelect,
    }),
    prisma.task.count({ where }),
  ]);

  return { tasks, total };
};

export const findTaskInOrg = async (
  organizationId: string,
  taskId: string,
  client: Prisma.TransactionClient | typeof prisma = prisma
) => {
  return await client.task.findFirst({
    where: {
      id: taskId,
      organizationId,
    },
    select: taskSelect,
  });
};

export const findProjectMemberInOrg = async (
  organizationId: string,
  projectId: string,
  membershipId: string,
  client: Prisma.TransactionClient | typeof prisma = prisma
) => {
  return await client.projectMember.findFirst({
    where: {
      organizationId,
      projectId,
      membershipId,
      membership: {
        status: "ACTIVE",
        user: {
          status: "ACTIVE",
        },
      },
    },
    select: {
      id: true,
      membershipId: true,
      projectRole: true,
      membership: {
        select: {
          role: true,
        },
      },
    },
  });
};

export const findActivityByProject = async (params: {
  organizationId: string;
  projectId: string;
  skip: number;
  take: number;
}) => {
  const where = {
    organizationId: params.organizationId,
    projectId: params.projectId,
  };

  const [logs, total] = await Promise.all([
    prisma.activityLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: params.skip,
      take: params.take,
      select: {
        id: true,
        projectId: true,
        taskId: true,
        action: true,
        metadata: true,
        createdAt: true,
        actor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),
    prisma.activityLog.count({ where }),
  ]);

  return { logs, total };
};

export const findActivityByTask = async (params: {
  organizationId: string;
  taskId: string;
  skip: number;
  take: number;
}) => {
  const where = {
    organizationId: params.organizationId,
    taskId: params.taskId,
  };

  const [logs, total] = await Promise.all([
    prisma.activityLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: params.skip,
      take: params.take,
      select: {
        id: true,
        projectId: true,
        taskId: true,
        action: true,
        metadata: true,
        createdAt: true,
        actor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),
    prisma.activityLog.count({ where }),
  ]);

  return { logs, total };
};
