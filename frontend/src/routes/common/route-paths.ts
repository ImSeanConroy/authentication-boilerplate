export const AUTH_ROUTES = {
  LOGIN: "/login",
  REGISTER: "/register",
  TWO_FACTOR: "/2fa",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
  SET_PASSWORD: "/set-password",
  REQUEST_EMAIL: "/email-verification",
} as const;

export const SETUP_ROUTES = {
  PROFILE: "/profile-setup",
} as const;

export const PROTECTED_ROUTES = {
  DASHBOARD: "/",
  TASKS: "/tasks",
  NOT_IMPLEMENTED: "/not-implemented",
} as const;

export const ADMIN_ROUTES = {
  USERS: "/admin/users",
} as const;
