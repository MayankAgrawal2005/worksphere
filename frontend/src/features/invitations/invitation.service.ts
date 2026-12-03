import apiRequest from "@/lib/api";

export interface CreateInvitationInput {
  email: string;
  role: "PROJECT_MANAGER" | "MEMBER" | "AUDITOR";
  organizationId: string;
}

export const createInvitation = async (data: CreateInvitationInput) => {
  return await apiRequest("/v1/invitations", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const verifyInvitation = async (token: string) => {
  return await apiRequest("/v1/invitations/verify", {
    method: "POST",
    body: JSON.stringify({ token }),
    skipRefresh: true,
  });
};

export interface RegisterFromInvitationInput {
  token: string;
  name: string;
  password: string;
}

export const registerFromInvitation = async (
  data: RegisterFromInvitationInput
) => {
  return await apiRequest("/v1/invitations/accept/register", {
    method: "POST",
    body: JSON.stringify(data),
    skipRefresh: true,
  });
};

export const acceptInvitation = async (token: string) => {
  return await apiRequest("/v1/invitations/accept", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
};

export const getOrganizationInvitations = async (
  organizationId: string,
  page = 1,
  limit = 20
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/invitations?page=${page}&limit=${limit}`,
    { method: "GET" }
  );
};

export const revokeOrganizationInvitation = async (
  organizationId: string,
  invitationId: string
) => {
  return await apiRequest(
    `/v1/organizations/${organizationId}/invitations/${invitationId}`,
    { method: "DELETE" }
  );
};
