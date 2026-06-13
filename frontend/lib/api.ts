/**
 * API configuration for Xeno Mini CRM.
 * Uses NEXT_PUBLIC_API_URL env var with fallback to localhost.
 */

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const STUB_SERVICE_URL = process.env.NEXT_PUBLIC_STUB_URL || "http://localhost:8001";

export async function apiFetch<T = any>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API ${res.status}: ${err}`);
  }
  return res.json();
}
