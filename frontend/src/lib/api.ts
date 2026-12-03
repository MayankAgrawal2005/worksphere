const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not configured");
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly errors?: unknown;

  constructor(message: string, status: number, errors?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

type ApiOptions = RequestInit & {
  skipRefresh?: boolean;
};

let ongoingRefresh: Promise<boolean> | null = null;

const attemptTokenRefresh = async (): Promise<boolean> => {
  if (!ongoingRefresh) {
    ongoingRefresh = fetch(`${API_URL}/v1/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        ongoingRefresh = null;
      });
  }

  return ongoingRefresh;
};

const AUTH_NO_REFRESH_PATHS = [
  "/v1/auth/login",
  "/v1/auth/register",
  "/v1/auth/refresh",
  "/v1/auth/logout",
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
];

const apiRequest = async (
  endpoint: string,
  options: ApiOptions = {}
) => {
  const { skipRefresh, ...fetchOptions } = options;

  const execute = () =>
    fetch(`${API_URL}${endpoint}`, {
      ...fetchOptions,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...fetchOptions.headers,
      },
    });

  let response = await execute();

  if (
    response.status === 401 &&
    !skipRefresh &&
    !AUTH_NO_REFRESH_PATHS.some((path) => endpoint.startsWith(path))
  ) {
    const refreshed = await attemptTokenRefresh();
    if (refreshed) {
      response = await execute();
    }
  }

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      data.message || "Something went wrong",
      response.status,
      data.errors
    );
  }

  return data;
};

export default apiRequest;
