const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not configured");
}

type ApiOptions = RequestInit;

const apiRequest = async (
  endpoint: string,
  options: ApiOptions = {}
) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
     credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

export default apiRequest;