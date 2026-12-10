import { config } from "@/config"

const API_BASE_URL = `${config.BACKEND_URL}/api`

/**
 * Calls the backend API with the session cookie and returns the parsed JSON.
 * Throws an Error carrying the backend's message (or `fallback`) on failure.
 */
export const apiRequest = async <T>(
  path: string,
  fallback: string,
  init: RequestInit = {}
): Promise<T> => {
  let res: Response
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      credentials: "include",
      ...init,
      headers: {
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err
    throw new Error(fallback)
  }

  const body = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(body?.message || fallback)
  }
  return body as T
}

/**
 * Unwraps a Better Auth client result (`{ data, error }`), throwing on error
 * so it can be used as a TanStack Query `queryFn` / `mutationFn`.
 */
export const unwrapAuth = <T>(
  result: { data: T | null; error: { message?: string } | null },
  fallback: string
): T => {
  if (result.error) throw new Error(result.error.message || fallback)
  return result.data as T
}
