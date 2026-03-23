const frontendBaseUrl =
  import.meta.env.VITE_FRONTEND_URL ?? "http://localhost:5173"

export const backendBaseUrl =
  import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3000"

export function toFrontendUrl(path: string) {
  return new URL(path, frontendBaseUrl).toString()
}
