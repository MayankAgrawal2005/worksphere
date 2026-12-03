import apiRequest from "@/lib/api";

export type OrganizationRoleType =
  | "ORG_OWNER"
  | "PROJECT_MANAGER"
  | "MEMBER"
  | "AUDITOR";

export type MembershipStatusType = "ACTIVE" | "SUSPENDED" | "REMOVED";

export interface OrganizationOverview {
  organization: {
    id: string;
    name: string;
    status: "ACTIVE" | "SUSPENDED";
    createdAt: string;
  };
  totalMembers: number;
  activeTeams: number;
  pendingInvitations: number;
  totalProjects: number;
  totalTasks: number;
}

export interface OrganizationMemberItem {
  id: string;
  userId: string;
  organizationId: string;
  name: string;
  email: string;
  userStatus: "ACTIVE" | "INACTIVE" | "SUSPENDED";
  role: OrganizationRoleType;
  status: MembershipStatusType;
  joinedAt: string;
}

export const getOrganizationOverview = async (organizationId: string) => {
  return await apiRequest(`/v1/organizations/${organizationId}/overview`, {
    method: "GET",
  });
};

export const getOrganizationMembers = async (
  organizationId: string,
  params?: {
    page?: number;
    limit?: number;
    role?: OrganizationRoleType | "";
    status?: MembershipStatusType | "";
    search?: string;
  }
) => {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.role) query.set("role", params.role);
  if (params?.status) query.set("status", params.status);
  if (params?.search) query.set("search", params.search);

  const qs = query.toString();
  return await apiRequest(
    `/v1/organizations/${organizationId}/members${qs ? `?${qs}` : ""}`,
    { method: "GET" }
  );
};

export const updateMemberRole = async (
  organizationId: string,
  membershipId: string,
  role: OrganizationRoleType
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/members/${membershipId}/role`,
    {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }
  );
};

export const updateMemberStatus = async (
  organizationId: string,
  membershipId: string,
  status: "ACTIVE" | "SUSPENDED"
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/members/${membershipId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }
  );
};

export const removeOrganizationMember = async (
  organizationId: string,
  membershipId: string
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/members/${membershipId}`,
    {
      method: "DELETE",
    }
  );
};
