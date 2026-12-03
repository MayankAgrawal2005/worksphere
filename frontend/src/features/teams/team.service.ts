import apiRequest from "@/lib/api";

export interface TeamMemberItem {
  id: string;
  membershipId: string;
  joinedAt: string;
  role: string;
  status: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface TeamItem {
  id: string;
  organizationId: string;
  name: string;
  description: string | null;
  createdBy: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
  members: TeamMemberItem[];
}

export const getOrganizationTeams = async (
  organizationId: string,
  params?: { page?: number; limit?: number; search?: string }
) => {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.search) query.set("search", params.search);

  const qs = query.toString();
  return await apiRequest(
    `/v1/organizations/${organizationId}/teams${qs ? `?${qs}` : ""}`,
    { method: "GET" }
  );
};

export const createOrganizationTeam = async (
  organizationId: string,
  data: { name: string; description?: string }
) => {
  return await apiRequest(`/v1/organizations/${organizationId}/teams`, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateOrganizationTeam = async (
  organizationId: string,
  teamId: string,
  data: { name?: string; description?: string | null }
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/teams/${teamId}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );
};

export const deleteOrganizationTeam = async (
  organizationId: string,
  teamId: string
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/teams/${teamId}`,
    {
      method: "DELETE",
    }
  );
};

export const addMemberToTeam = async (
  organizationId: string,
  teamId: string,
  membershipId: string
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/teams/${teamId}/members`,
    {
      method: "POST",
      body: JSON.stringify({ membershipId }),
    }
  );
};

export const removeMemberFromTeam = async (
  organizationId: string,
  teamId: string,
  membershipId: string
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/teams/${teamId}/members/${membershipId}`,
    {
      method: "DELETE",
    }
  );
};
