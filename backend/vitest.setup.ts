const TEST_ENV: Record<string, string> = {
  NODE_ENV: "test",
  SECRET: "test-secret-at-least-32-characters-long",
  POSTGRES_USER: "testuser",
  POSTGRES_PASSWORD: "testpass",
  POSTGRES_DB: "testdb",
  POSTGRES_HOST: "localhost",
  POSTGRES_PORT: "5432",
  DATABASE_URL: "postgres://testuser:testpass@localhost:5432/testdb",
  ENABLE_GOOGLE_AUTH: "false",
  ENABLE_GITHUB_AUTH: "false",
  ENABLE_STRIPE_PAYMENT: "false",
  GOOGLE_CLIENT_ID: "",
  GOOGLE_CLIENT_SECRET: "",
  GITHUB_CLIENT_ID: "",
  GITHUB_CLIENT_SECRET: "",
  RESEND_API_KEY: "re_test",
  STRIPE_SECRET_KEY: "",
  STRIPE_WEBHOOK_SECRET: "",
  STRIPE_BASIC_PRICE_ID: "price_basic",
  STRIPE_PRO_PRICE_ID: "price_pro",
};

for (const [key, value] of Object.entries(TEST_ENV)) {
  process.env[key] = key === "NODE_ENV" ? value : (process.env[key] ?? value);
}
