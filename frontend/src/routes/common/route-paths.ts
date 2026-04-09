export const AUTH_ROUTES = {
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  TWO_FACTOR: "/auth/2fa",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",
  SET_PASSWORD: "/auth/set-password",
  REQUEST_EMAIL: "/auth/email-verification",
} as const;

export const PROTECTED_ROUTES = {
  DASHBOARD: "/",
  SETTINGS: "/settings",
  TASKS: "/tasks",
  NOT_IMPLEMENTED: "/not-implemented",
} as const;
