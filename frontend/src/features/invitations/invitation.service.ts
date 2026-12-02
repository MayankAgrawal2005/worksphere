
import apiRequest from "@/lib/api";

export interface CreateInvitationInput {
  email: string;
  role: "PROJECT_MANAGER" | "MEMBER" | "AUDITOR";
  organizationId: string;
}

export const createInvitation = async (
  data: CreateInvitationInput
) => {
  return await apiRequest("/invitations", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const verifyInvitation = async (token: string) => {
  return await apiRequest("/invitations/verify", {
    method: "POST",
    body: JSON.stringify({ token }),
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
  return await apiRequest("/invitations/accept/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
};