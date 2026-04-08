const frontendBaseUrl =
  import.meta.env.VITE_FRONTEND_URL ?? "http://localhost:5173"

export const backendBaseUrl =
  import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3000"

function sanitizeUrlPart(value: string) {
  return value.replace(/\r?\n/g, "").trim()
}

function sanitizeFrontendBaseUrl(baseUrl: string) {
  const cleaned = sanitizeUrlPart(baseUrl)
  // Guard against accidental env values such as "http://localhost:5173/n".
  return cleaned.endsWith("/n") ? cleaned.slice(0, -2) : cleaned
}

export function toFrontendUrl(path: string) {
  return new URL(sanitizeUrlPart(path), sanitizeFrontendBaseUrl(frontendBaseUrl)).toString()
}
