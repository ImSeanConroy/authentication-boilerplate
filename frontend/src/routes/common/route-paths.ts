export const AUTH_ROUTES = {
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  REQUEST_EMAIL: "/auth/email-verification",
} as const;

export const PROTECTED_ROUTES = {
  DASHBOARD: "/",
  SETTINGS: "/settings",
} as const;
