import apiRequest from "@/lib/api";

export type TaskStatusType = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
export type TaskPriorityType = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface SubtaskItem {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskCommentItem {
  id: string;
  taskId: string;
  authorMembershipId: string;
  body: string;
  createdAt: string;
  updatedAt: string;
  author: {
    id: string;
    role: string;
    user: {
      id: string;
      name: string;
      email: string;
    };
  };
}

export interface TaskAttachmentItem {
  id: string;
  taskId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  uploadedBy: {
    id: string;
    name: string;
    email: string;
  };
}

export interface ActivityLogItem {
  id: string;
  projectId: string | null;
  taskId: string | null;
  action: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  actor: {
    id: string;
    name: string;
    email: string;
  };
}

export interface TaskItem {
  id: string;
  organizationId: string;
  projectId: string;
  milestoneId: string | null;
  title: string;
  description: string | null;
  status: TaskStatusType;
  priority: TaskPriorityType;
  assigneeMembershipId: string | null;
  createdById: string;
  dueDate: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  project: { id: string; name: string };
  milestone: { id: string; title: string; status: string } | null;
  assignee: {
    id: string;
    role: string;
    status: string;
    user: { id: string; name: string; email: string };
  } | null;
  createdBy: { id: string; name: string; email: string };
  subtasks: SubtaskItem[];
  comments: TaskCommentItem[];
  attachments: TaskAttachmentItem[];
}

export const getProjectTasks = async (
  organizationId: string,
  projectId: string,
  params?: {
    page?: number;
    limit?: number;
    status?: TaskStatusType | "";
    priority?: TaskPriorityType | "";
    search?: string;
  }
) => {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.status) query.set("status", params.status);
  if (params?.priority) query.set("priority", params.priority);
  if (params?.search) query.set("search", params.search);

  const qs = query.toString();
  return await apiRequest(
    `/v1/organizations/${organizationId}/projects/${projectId}/tasks${qs ? `?${qs}` : ""}`,
    { method: "GET" }
  );
};

export const getMyTasks = async (
  organizationId: string,
  params?: {
    page?: number;
    limit?: number;
    status?: TaskStatusType | "";
    priority?: TaskPriorityType | "";
  }
) => {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.status) query.set("status", params.status);
  if (params?.priority) query.set("priority", params.priority);

  const qs = query.toString();
  return await apiRequest(
    `/v1/organizations/${organizationId}/tasks/my${qs ? `?${qs}` : ""}`,
    { method: "GET" }
  );
};

export const getTaskById = async (organizationId: string, taskId: string) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/tasks/${taskId}`,
    { method: "GET" }
  );
};

export const createTask = async (
  organizationId: string,
  projectId: string,
  data: {
    title: string;
    description?: string;
    priority: TaskPriorityType;
    milestoneId?: string | null;
    assigneeMembershipId?: string | null;
    dueDate?: string | null;
  }
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/projects/${projectId}/tasks`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
};

export const updateTask = async (
  organizationId: string,
  taskId: string,
  data: {
    version: number;
    title?: string;
    description?: string | null;
    status?: TaskStatusType;
    priority?: TaskPriorityType;
    milestoneId?: string | null;
    dueDate?: string | null;
  }
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/tasks/${taskId}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );
};

export const assignTask = async (
  organizationId: string,
  taskId: string,
  data: { version: number; assigneeMembershipId: string | null }
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/tasks/${taskId}/assign`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );
};

export const deleteTask = async (organizationId: string, taskId: string) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/tasks/${taskId}`,
    { method: "DELETE" }
  );
};

export const createSubtask = async (
  organizationId: string,
  taskId: string,
  title: string
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/tasks/${taskId}/subtasks`,
    {
      method: "POST",
      body: JSON.stringify({ title }),
    }
  );
};

export const updateSubtask = async (
  organizationId: string,
  taskId: string,
  subtaskId: string,
  data: { title?: string; isCompleted?: boolean }
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/tasks/${taskId}/subtasks/${subtaskId}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );
};

export const deleteSubtask = async (
  organizationId: string,
  taskId: string,
  subtaskId: string
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/tasks/${taskId}/subtasks/${subtaskId}`,
    { method: "DELETE" }
  );
};

export const createTaskComment = async (
  organizationId: string,
  taskId: string,
  body: string
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/tasks/${taskId}/comments`,
    {
      method: "POST",
      body: JSON.stringify({ body }),
    }
  );
};

export const deleteTaskComment = async (
  organizationId: string,
  taskId: string,
  commentId: string
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/tasks/${taskId}/comments/${commentId}`,
    { method: "DELETE" }
  );
};

export const uploadTaskAttachment = async (
  organizationId: string,
  taskId: string,
  data: { fileName: string; mimeType: string; contentBase64: string }
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/tasks/${taskId}/attachments`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
};

export const getAttachmentDownloadUrl = (
  organizationId: string,
  taskId: string,
  attachmentId: string
) => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api";
  return `${apiUrl}/v1/organizations/${organizationId}/tasks/${taskId}/attachments/${attachmentId}/download`;
};

export const deleteTaskAttachment = async (
  organizationId: string,
  taskId: string,
  attachmentId: string
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/tasks/${taskId}/attachments/${attachmentId}`,
    { method: "DELETE" }
  );
};

export const getProjectActivity = async (
  organizationId: string,
  projectId: string,
  limit = 25
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/projects/${projectId}/activity?limit=${limit}`,
    { method: "GET" }
  );
};

export const getTaskActivity = async (
  organizationId: string,
  taskId: string,
  limit = 25
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/tasks/${taskId}/activity?limit=${limit}`,
    { method: "GET" }
  );
};
