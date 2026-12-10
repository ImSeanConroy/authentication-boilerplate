import "dotenv/config";
import fs from "node:fs";
import path from "node:path";

const ENV_DEFAULTS: Record<string, string> = {
  SECRET: "openapi-gen-secret",
  POSTGRES_USER: "postgres",
  POSTGRES_PASSWORD: "postgres",
  POSTGRES_DB: "postgres",
  POSTGRES_HOST: "localhost",
  POSTGRES_PORT: "5432",
  DATABASE_URL: "postgres://postgres:postgres@localhost:5432/postgres",
  ENABLE_GOOGLE_AUTH: "",
  GOOGLE_CLIENT_ID: "",
  GOOGLE_CLIENT_SECRET: "",
  ENABLE_GITHUB_AUTH: "",
  GITHUB_CLIENT_ID: "",
  GITHUB_CLIENT_SECRET: "",
  RESEND_API_KEY: "re_openapi_gen",
  ENABLE_STRIPE_PAYMENT: "",
  STRIPE_SECRET_KEY: "",
  STRIPE_WEBHOOK_SECRET: "",
  STRIPE_BASIC_PRICE_ID: "",
  STRIPE_PRO_PRICE_ID: "",
};
for (const [key, value] of Object.entries(ENV_DEFAULTS)) {
  process.env[key] ??= value;
}

// Imported dynamically so the defaults above are applied first
// (static ESM imports would run before this module's body).
const { OpenApiGeneratorV31 } = await import("@asteasolutions/zod-to-openapi");
const { registry } = await import("../lib/openapi.js");
const { config } = await import("../common/config/app.config.js");

// Schemas
await import("../common/schema/common.schema.js");
await import("../common/schema/auth.schema.js");
await import("../common/schema/task.schema.js");

// Routes
await import("../routes/auth.route.js");
await import("../routes/auth-account.route.js");
await import("../routes/auth-two-factor.route.js");
await import("../routes/auth-subscription.route.js");
await import("../routes/protected.route.js");
await import("../routes/task.route.js");
await import("../routes/system.route.js");

const generator = new OpenApiGeneratorV31(registry.definitions);

const doc = generator.generateDocument({
  openapi: "3.1.0",
  info: {
    title: "Authentication SaaS API",
    version: "0.1.0",
    description:
      "API documentation for the Authentication SaaS platform built with Express, PostgreSQL, and Better Auth, covering authentication, account management, two-factor authentication, subscriptions, tasks, and health checks.",
    contact: {
      name: "Sean Conroy",
    },
    license: {
      name: "MIT",
    },
  },
  servers: [
    {
      url: config.BASE_PATH || "/",
      description: `${config.NODE_ENV} server`,
    },
  ],
  tags: [
    {
      name: "Authentication",
      description:
        "Better Auth routes for email and social sign-up/sign-in, OAuth callbacks, sessions, email verification and password reset.",
    },
    {
      name: "Account",
      description:
        "Better Auth routes for updating the profile, email and password, and deleting the account.",
    },
    {
      name: "Sessions",
      description: "Better Auth routes for listing and revoking the user's sessions.",
    },
    {
      name: "Linked Accounts",
      description: "Better Auth routes for linking and unlinking Google/GitHub accounts.",
    },
    {
      name: "Two-Factor",
      description: "Better Auth TOTP two-factor authentication and backup codes.",
    },
    {
      name: "Subscriptions",
      description:
        "Better Auth Stripe plugin routes for plans, checkout, the billing portal and webhooks. Only available when ENABLE_STRIPE_PAYMENT is set.",
    },
    {
      name: "User",
      description: "Authenticated user information.",
    },
    {
      name: "Tasks",
      description: "Create, read, update, and delete tasks.",
    },
    {
      name: "System",
      description: "Service health and operational status endpoints.",
    },
  ],
});

const outputPath = path.resolve(process.cwd(), "openapi.json");
fs.writeFileSync(outputPath, `${JSON.stringify(doc, null, 2)}\n`);
console.log(`Generated ${outputPath}`);
process.exit(0);
