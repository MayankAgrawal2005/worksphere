import apiRequest from "@/lib/api";

export type ProjectStatusType =
  | "ACTIVE"
  | "ON_HOLD"
  | "COMPLETED"
  | "ARCHIVED";

export type ProjectMemberRoleType = "LEAD" | "CONTRIBUTOR" | "VIEWER";
export type MilestoneStatusType = "OPEN" | "COMPLETED";

export interface ProjectMemberItem {
  id: string;
  membershipId: string;
  projectRole: ProjectMemberRoleType;
  addedAt: string;
  orgRole: string;
  status: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface MilestoneItem {
  id: string;
  organizationId: string;
  projectId: string;
  title: string;
  description: string | null;
  dueDate: string | null;
  status: MilestoneStatusType;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectItem {
  id: string;
  organizationId: string;
  teamId: string | null;
  team: { id: string; name: string } | null;
  name: string;
  description: string | null;
  status: ProjectStatusType;
  archivedAt: string | null;
  createdBy: { id: string; name: string; email: string };
  createdAt: string;
  updatedAt: string;
  members: ProjectMemberItem[];
  milestones: MilestoneItem[];
}

export const getProjects = async (
  organizationId: string,
  params?: {
    page?: number;
    limit?: number;
    status?: ProjectStatusType | "";
    search?: string;
  }
) => {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.status) query.set("status", params.status);
  if (params?.search) query.set("search", params.search);

  const qs = query.toString();
  return await apiRequest(
    `/v1/organizations/${organizationId}/projects${qs ? `?${qs}` : ""}`,
    { method: "GET" }
  );
};

export const getProjectById = async (
  organizationId: string,
  projectId: string
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/projects/${projectId}`,
    { method: "GET" }
  );
};

export const createProject = async (
  organizationId: string,
  data: { name: string; description?: string; teamId?: string | null }
) => {
  return await apiRequest(`/v1/organizations/${organizationId}/projects`, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateProject = async (
  organizationId: string,
  projectId: string,
  data: {
    name?: string;
    description?: string | null;
    status?: ProjectStatusType;
    teamId?: string | null;
  }
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/projects/${projectId}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );
};

export const deleteProject = async (
  organizationId: string,
  projectId: string
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/projects/${projectId}`,
    { method: "DELETE" }
  );
};

export const addProjectMember = async (
  organizationId: string,
  projectId: string,
  data: { membershipId: string; projectRole: ProjectMemberRoleType }
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/projects/${projectId}/members`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
};

export const removeProjectMember = async (
  organizationId: string,
  projectId: string,
  membershipId: string
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/projects/${projectId}/members/${membershipId}`,
    { method: "DELETE" }
  );
};

export const createMilestone = async (
  organizationId: string,
  projectId: string,
  data: { title: string; description?: string; dueDate?: string | null }
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/projects/${projectId}/milestones`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
};

export const updateMilestone = async (
  organizationId: string,
  projectId: string,
  milestoneId: string,
  data: {
    title?: string;
    description?: string | null;
    dueDate?: string | null;
    status?: MilestoneStatusType;
  }
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/projects/${projectId}/milestones/${milestoneId}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );
};

export const deleteMilestone = async (
  organizationId: string,
  projectId: string,
  milestoneId: string
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/projects/${projectId}/milestones/${milestoneId}`,
    { method: "DELETE" }
  );
};
