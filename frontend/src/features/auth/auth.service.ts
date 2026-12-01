import apiRequest from "@/lib/api";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  organizationName: string;
}

export const registerOwner = async (data: RegisterInput) => {
  return await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
};


export interface LoginInput {
  email: string;
  password: string;
}


export const loginUser = async (data: LoginInput) => {
  return await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const getCurrentUser = async () => {
  return await apiRequest("/auth/me", {
    method: "GET",
  });
};