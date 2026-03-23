import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { passkey } from "@better-auth/passkey";
import { db } from "../../db/db.js";
import { config } from "../../common/config/app.config.js";

export const auth = betterAuth({
  baseURL: config.BETTER_AUTH_URL,
  secret: config.BETTER_AUTH_SECRET,
  trustedOrigins: config.TRUSTED_ORIGINS,
  emailAndPassword: {
    enabled: true,
  },
  plugins: [twoFactor(), passkey()],
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
});
