import apiRequest from "@/lib/api";

export interface PlatformStats {
  totalOrganizations: number;
  activeOrganizations: number;
  suspendedOrganizations: number;
  totalUsers: number;
  pendingInvitations: number;
}

export interface AdminOrganizationItem {
  id: string;
  name: string;
  status: "ACTIVE" | "SUSPENDED";
  createdAt: string;
  updatedAt: string;
  activeMembersCount: number;
  pendingInvitationsCount: number;
  owner: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export const getPlatformStats = async () => {
  return await apiRequest("/v1/admin/stats", { method: "GET" });
};

export const getAdminOrganizations = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: "ACTIVE" | "SUSPENDED" | "";
}) => {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.search) query.set("search", params.search);
  if (params?.status) query.set("status", params.status);

  const qs = query.toString();
  return await apiRequest(`/v1/admin/organizations${qs ? `?${qs}` : ""}`, {
    method: "GET",
  });
};

export const updateOrganizationStatus = async (
  orgId: string,
  status: "ACTIVE" | "SUSPENDED"
) => {
  return await apiRequest(`/v1/admin/organizations/${orgId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
};
