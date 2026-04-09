import LoginPage from "../../pages/login-page";
import RegisterPage from "../../pages/register-page";
import TwoFactorPage from "../../pages/two-factor-page";
import ForgotPasswordPage from "../../pages/forgot-password-page";
import ResetPasswordPage from "../../pages/reset-password-page";
import SetPasswordPage from "../../pages/set-password-page";
import EmailVerificationPage from "../../pages/email-verification-page";
import HomePage from "../../pages/home-page";
import SettingsPage from "../../pages/settings-page";
import TasksPage from "../../pages/tasks-page";

import { AUTH_ROUTES, PROTECTED_ROUTES } from "./route-paths";

export const authenticationRoutePaths = [
  { path: AUTH_ROUTES.LOGIN, element: <LoginPage /> },
  { path: AUTH_ROUTES.REGISTER, element: <RegisterPage /> },
  { path: AUTH_ROUTES.TWO_FACTOR, element: <TwoFactorPage /> },
  { path: AUTH_ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
  { path: AUTH_ROUTES.RESET_PASSWORD, element: <ResetPasswordPage /> },
  { path: AUTH_ROUTES.SET_PASSWORD, element: <SetPasswordPage /> },
  { path: AUTH_ROUTES.REQUEST_EMAIL, element: <EmailVerificationPage /> },
];

export const protectedRoutePaths = [
  { path: PROTECTED_ROUTES.DASHBOARD, element: <HomePage /> },
  { path: PROTECTED_ROUTES.SETTINGS, element: <SettingsPage /> },
  { path: PROTECTED_ROUTES.TASKS, element: <TasksPage /> },
];
