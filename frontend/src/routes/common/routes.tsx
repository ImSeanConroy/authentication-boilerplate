import LoginPage from "@/pages/login-page";
import RegisterPage from "@/pages/register-page";
import HomePage from "@/pages/home-page";
import SettingsPage from "../../pages/settings-page";

import { AUTH_ROUTES, PROTECTED_ROUTES } from "./route-paths";

export const authenticationRoutePaths = [
  { path: AUTH_ROUTES.LOGIN, element: <LoginPage /> },
  { path: AUTH_ROUTES.REGISTER, element: <RegisterPage /> },
];

export const protectedRoutePaths = [
  { path: PROTECTED_ROUTES.DASHBOARD, element: <HomePage /> },
  { path: PROTECTED_ROUTES.SETTINGS, element: <SettingsPage /> },
];
