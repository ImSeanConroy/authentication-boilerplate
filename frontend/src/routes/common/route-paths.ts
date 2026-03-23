export const AUTH_ROUTES = {
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",
  REQUEST_EMAIL: "/auth/email-verification",
} as const;

export const PROTECTED_ROUTES = {
  DASHBOARD: "/",
  SETTINGS: "/settings",
} as const;
