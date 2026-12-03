import apiRequest from "@/lib/api";

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  platformRole: "PLATFORM_ADMIN" | null;
}

export interface MembershipSummary {
  organizationId: string;
  organizationName: string;
  organizationStatus?: "ACTIVE" | "SUSPENDED";
  role: "ORG_OWNER" | "PROJECT_MANAGER" | "MEMBER" | "AUDITOR";
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  organizationName: string;
}

export const registerOwner = async (data: RegisterInput) => {
  return await apiRequest("/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
    skipRefresh: true,
  });
};

export interface LoginInput {
  email: string;
  password: string;
}

export const loginUser = async (data: LoginInput) => {
  return await apiRequest("/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
    skipRefresh: true,
  });
};

export const getCurrentUser = async () => {
  return await apiRequest("/v1/auth/me", {
    method: "GET",
  });
};

export const logoutUser = async () => {
  return await apiRequest("/v1/auth/logout", {
    method: "POST",
    skipRefresh: true,
  });
};
