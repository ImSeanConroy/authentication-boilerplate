import "dotenv/config";
import { getEnv } from "../../utils/get-env.js";

/**
 * Interface describing the shape of the application configuration object.
 */
interface AppConfig {
  NODE_ENV: string;
  PORT: string;
  BASE_PATH: string;
  LOG_LEVEL: "debug" | "info" | "warn" | "error";

  BETTER_AUTH_URL: string;
  BETTER_AUTH_SECRET: string;
  DATABASE_URL: string;
  TRUSTED_ORIGINS: string[];
  
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  
  RESEND_API_KEY: string;
  RESEND_FROM_EMAIL: string;
  
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  STRIPE_BASIC_PRICE_ID?: string;
  STRIPE_PRO_PRICE_ID?: string;
  STRIPE_FREE_TRIAL_DAYS?: string;
}

/**
 * Reads environment variables and returns a typed configuration object.
 * Uses defaults for optional values if not specified.
 */
const appConfig = (): AppConfig => ({
  NODE_ENV: getEnv("NODE_ENV", "development"),
  PORT: getEnv("PORT", "3000"),
  BASE_PATH: getEnv("BASE_PATH", "/api"),
  LOG_LEVEL: getEnv("LOG_LEVEL", "debug") as
    | "debug"
    | "info"
    | "warn"
    | "error",

  BETTER_AUTH_URL: getEnv("BETTER_AUTH_URL", "http://localhost:3000"),
  BETTER_AUTH_SECRET: getEnv("BETTER_AUTH_SECRET"),
  DATABASE_URL: getEnv("DATABASE_URL"),
  TRUSTED_ORIGINS: getEnv("TRUSTED_ORIGINS", "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),

  GOOGLE_CLIENT_ID: getEnv("GOOGLE_CLIENT_ID"),
  GOOGLE_CLIENT_SECRET: getEnv("GOOGLE_CLIENT_SECRET"),
  GITHUB_CLIENT_ID: getEnv("GITHUB_CLIENT_ID"),
  GITHUB_CLIENT_SECRET: getEnv("GITHUB_CLIENT_SECRET"),

  RESEND_API_KEY: getEnv("RESEND_API_KEY"),
  RESEND_FROM_EMAIL: getEnv("RESEND_FROM_EMAIL", "Your App <onboarding@resend.dev>"),


  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
  STRIPE_BASIC_PRICE_ID: process.env.STRIPE_BASIC_PRICE_ID,
  STRIPE_PRO_PRICE_ID: process.env.STRIPE_PRO_PRICE_ID,
  STRIPE_FREE_TRIAL_DAYS: process.env.STRIPE_FREE_TRIAL_DAYS,
});

export const config = appConfig();