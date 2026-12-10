import "dotenv/config";
import { getEnv } from "../../utils/get-env.js";

/**
 * Interface describing the shape of the application configuration object.
 */
interface AppConfig {
  NODE_ENV: string;
  PORT: string;
  BASE_PATH: string;
  LOG_LEVEL: "fatal" | "error" | "warn" | "info" | "debug" | "trace";

  BACKEND_URL: string;
  SECRET: string;
  TRUSTED_ORIGINS: string[];
  ADMIN_USER_IDS: string[];

  POSTGRES_USER: string;
  POSTGRES_PASSWORD: string;
  POSTGRES_DB: string;
  POSTGRES_HOST: string;
  POSTGRES_PORT: string;
  DATABASE_URL: string;

  ENABLE_GOOGLE_AUTH: boolean;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  ENABLE_GITHUB_AUTH: boolean;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;

  RESEND_API_KEY: string;
  RESEND_FROM_EMAIL: string;

  ENABLE_STRIPE_PAYMENT: boolean;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  STRIPE_BASIC_PRICE_ID?: string;
  STRIPE_PRO_PRICE_ID?: string;
  STRIPE_FREE_TRIAL_DAYS?: string;
}

/**
 * Reads a feature flag. Only the exact string "true" enables it, so values
 * such as "false", "0" or "" (as in .env.example) keep the feature off.
 */
const getFlag = (key: string): boolean =>
  getEnv(key, "false").trim().toLowerCase() === "true";

/**
 * Reads environment variables and returns a typed configuration object.
 * Uses defaults for optional values if not specified.
 */
const appConfig = (): AppConfig => ({
  NODE_ENV: getEnv("NODE_ENV", "development"),
  PORT: getEnv("PORT", "3000"),
  BASE_PATH: getEnv("BASE_PATH", "/api"),
  LOG_LEVEL: getEnv("LOG_LEVEL", "info") as
    | "fatal"
    | "error"
    | "warn"
    | "info"
    | "debug"
    | "trace",

  BACKEND_URL: getEnv("BACKEND_URL", "http://localhost:3000"),
  SECRET: getEnv("SECRET"),
  TRUSTED_ORIGINS: getEnv("TRUSTED_ORIGINS", "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  ADMIN_USER_IDS: getEnv("ADMIN_USER_IDS", "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean),

  POSTGRES_USER: getEnv("POSTGRES_USER"),
  POSTGRES_PASSWORD: getEnv("POSTGRES_PASSWORD"),
  POSTGRES_DB: getEnv("POSTGRES_DB"),
  POSTGRES_HOST: getEnv("POSTGRES_HOST"),
  POSTGRES_PORT: getEnv("POSTGRES_PORT"),
  DATABASE_URL: getEnv("DATABASE_URL"),

  ENABLE_GOOGLE_AUTH: getFlag("ENABLE_GOOGLE_AUTH"),
  GOOGLE_CLIENT_ID: getEnv("GOOGLE_CLIENT_ID"),
  GOOGLE_CLIENT_SECRET: getEnv("GOOGLE_CLIENT_SECRET"),
  ENABLE_GITHUB_AUTH: getFlag("ENABLE_GITHUB_AUTH"),
  GITHUB_CLIENT_ID: getEnv("GITHUB_CLIENT_ID"),
  GITHUB_CLIENT_SECRET: getEnv("GITHUB_CLIENT_SECRET"),

  RESEND_API_KEY: getEnv("RESEND_API_KEY"),
  RESEND_FROM_EMAIL: getEnv(
    "RESEND_FROM_EMAIL",
    "Your App <onboarding@resend.dev>",
  ),

  ENABLE_STRIPE_PAYMENT: getFlag("ENABLE_STRIPE_PAYMENT"),
  STRIPE_SECRET_KEY: getEnv("STRIPE_SECRET_KEY"),
  STRIPE_WEBHOOK_SECRET: getEnv("STRIPE_WEBHOOK_SECRET"),
  STRIPE_BASIC_PRICE_ID: getEnv("STRIPE_BASIC_PRICE_ID"),
  STRIPE_PRO_PRICE_ID: getEnv("STRIPE_PRO_PRICE_ID"),
});

export const config = appConfig();
