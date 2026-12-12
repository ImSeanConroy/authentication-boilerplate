import LoginPage from "../../pages/auth/login-page";
import RegisterPage from "../../pages/auth/register-page";
import TwoFactorPage from "../../pages/auth/two-factor-page";
import ForgotPasswordPage from "../../pages/auth/forgot-password-page";
import ResetPasswordPage from "../../pages/auth/reset-password-page";
import SetPasswordPage from "../../pages/auth/set-password-page";
import EmailVerificationPage from "../../pages/auth/email-verification-page";
import ProfileSetupPage from "../../pages/auth/profile-setup-page";
import HomePage from "../../pages/app/home-page";
import TasksPage from "../../pages/app/tasks-page";
import AdminUsersPage from "../../pages/admin/admin-users-page";

import { ADMIN_ROUTES, AUTH_ROUTES, PROTECTED_ROUTES, SETUP_ROUTES } from "./route-paths";
import NotImplemented from "@/pages/app/not-implemented";

export const authenticationRoutePaths = [
  { path: AUTH_ROUTES.LOGIN, element: <LoginPage /> },
  { path: AUTH_ROUTES.REGISTER, element: <RegisterPage /> },
  { path: AUTH_ROUTES.TWO_FACTOR, element: <TwoFactorPage /> },
  { path: AUTH_ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
  { path: AUTH_ROUTES.RESET_PASSWORD, element: <ResetPasswordPage /> },
  { path: AUTH_ROUTES.SET_PASSWORD, element: <SetPasswordPage /> },
  { path: AUTH_ROUTES.REQUEST_EMAIL, element: <EmailVerificationPage /> },
];

export const setupRoutePaths = [
  { path: SETUP_ROUTES.PROFILE, element: <ProfileSetupPage /> },
];

export const protectedRoutePaths = [
  { path: PROTECTED_ROUTES.DASHBOARD, element: <HomePage /> },
  { path: PROTECTED_ROUTES.TASKS, element: <TasksPage /> },
  { path: PROTECTED_ROUTES.NOT_IMPLEMENTED, element: <NotImplemented /> },
];

export const adminRoutePaths = [
  { path: ADMIN_ROUTES.USERS, element: <AdminUsersPage /> },
];
