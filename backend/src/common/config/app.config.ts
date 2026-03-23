import "dotenv/config";
import { getEnv } from "../../utils/get-env.js";

/**
 * Interface describing the shape of the application configuration object.
 */
interface AppConfig {
  NODE_ENV: string;
  PORT: string;
  BASE_PATH: string;
  BETTER_AUTH_URL: string;
  BETTER_AUTH_SECRET: string;
  DATABASE_URL: string;
  TRUSTED_ORIGINS: string[];
}

/**
 * Reads environment variables and returns a typed configuration object.
 * Uses defaults for optional values if not specified.
 */
const appConfig = (): AppConfig => ({
  NODE_ENV: getEnv("NODE_ENV", "development"),
  PORT: getEnv("PORT", "3000"),
  BASE_PATH: getEnv("BASE_PATH", "/api"),
  BETTER_AUTH_URL: getEnv("BETTER_AUTH_URL", "http://localhost:3000"),
  BETTER_AUTH_SECRET: getEnv("BETTER_AUTH_SECRET"),
  DATABASE_URL: getEnv("DATABASE_URL"),
  TRUSTED_ORIGINS: getEnv("TRUSTED_ORIGINS", "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
});

export const config = appConfig();