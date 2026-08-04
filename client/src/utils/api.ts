const rawBaseUrl = (import.meta as any).env?.VITE_API_BASE_URL || "";
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

export const getApiUrl = (endpoint: string): string => {
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${cleanEndpoint}`;
};
