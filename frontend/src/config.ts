export const config = {
  FRONTEND_URL: import.meta.env.VITE_FRONTEND_URL || "http://localhost:5173",
  BACKEND_URL: import.meta.env.VITE_BACKEND_URL || "http://localhost:3000",
  ENABLE_GOOGLE_AUTH: import.meta.env.VITE_ENABLE_GOOGLE_AUTH,
  ENABLE_GITHUB_AUTH: import.meta.env.VITE_ENABLE_GITHUB_AUTH
};