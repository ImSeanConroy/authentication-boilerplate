import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { passkey } from "@better-auth/passkey";
import { db } from "../../db/db.js";
import { config } from "../../common/config/app.config.js";

const hasGoogleOAuth =
  !!config.GOOGLE_CLIENT_ID && !!config.GOOGLE_CLIENT_SECRET;
const hasGithubOAuth =
  !!config.GITHUB_CLIENT_ID && !!config.GITHUB_CLIENT_SECRET;

export const auth = betterAuth({
  baseURL: config.BETTER_AUTH_URL,
  secret: config.BETTER_AUTH_SECRET,
  trustedOrigins: config.TRUSTED_ORIGINS,
  user: {
    deleteUser: {
      enabled: true,
      sendDeleteAccountVerification: async ({ user, url }) => {
        // Development-friendly default sender; wire an email service for production.
        console.log(`Delete account verification for ${user.email}: ${url}`);
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      // Development-friendly default sender; wire an email service for production.
      console.log(`Password reset for ${user.email}: ${url}`);
    },
  },
  emailVerification: {
    autoSignInAfterVerification: true,
    sendOnSignUp: true,
    sendVerificationEmail: async ({ user, url }) => {
      // Development-friendly default sender; wire an email service for production.
      console.log(`Verify email for ${user.email}: ${url}`);
    },
  },
  socialProviders: {
    ...(hasGoogleOAuth
      ? {
          google: {
            clientId: config.GOOGLE_CLIENT_ID!,
            clientSecret: config.GOOGLE_CLIENT_SECRET!,
          },
        }
      : {}),
    ...(hasGithubOAuth
      ? {
          github: {
            clientId: config.GITHUB_CLIENT_ID!,
            clientSecret: config.GITHUB_CLIENT_SECRET!,
          },
        }
      : {}),
  },
  plugins: [twoFactor(), passkey()],
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
});
