import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { stripe } from "@better-auth/stripe";
import Stripe from "stripe";
import { db } from "../../db/db.js";
import { config } from "../../common/config/app.config.js";
import { STRIPE_PLANS } from "./stripe.js";
import sendPasswordResetEmail from "../email/password-reset-email.js";
import sendEmailVerificationEmail from "../email/email-verification-email.js";
import sendDeleteAccountVerificationEmail from "../email/delete-account-email.js";
import sendChangeEmailConfirmationEmail from "../email/change-email-confirmation-email.js";
import sendSetPasswordEmail from "../email/set-password-email.js";
import { logger } from "../../common/config/logger.config.js";

const stripeClient = config.ENABLE_STRIPE_PAYMENT
  ? new Stripe(config.STRIPE_SECRET_KEY!, { apiVersion: "2026-02-25.clover" })
  : null;

if (config.ENABLE_STRIPE_PAYMENT) {
  logger.info("Stripe plugin enabled", { context: "Auth" });
} else {
  logger.warn("Stripe plugin disabled — missing environment variables", {
    context: "Auth",
  });
}

export const auth = betterAuth({
  baseURL: config.BACKEND_URL,
  secret: config.SECRET,
  trustedOrigins: config.TRUSTED_ORIGINS,
  user: {
    additionalFields: {
      onboarded: {
        type: "boolean",
        defaultValue: false,
      }
    },
    changeEmail: {
      enabled: true,
      sendChangeEmailConfirmation: async ({ user, url, newEmail }) => {
        logger.info(
          `Change email requested for user ${user.email} to ${newEmail}`,
        );
        await sendChangeEmailConfirmationEmail({ user, newEmail, url });
      },
    },
    deleteUser: {
      enabled: true,
      sendDeleteAccountVerification: async ({ user, url }) => {
        logger.info(`Delete account requested for user ${user.email}`);
        await sendDeleteAccountVerificationEmail({ user, url });
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      if (url.includes("set-password")) {
        logger.info(`Set password requested for user ${user.email}`);
        await sendSetPasswordEmail({ user, url });
      } else {
        logger.info(`Password reset requested for user ${user.email}`);
        await sendPasswordResetEmail({ user, url });
      }
    },
  },
  emailVerification: {
    autoSignInAfterVerification: true,
    sendOnSignUp: true,
    sendVerificationEmail: async ({ user, url }) => {
      logger.info(`Sign up verification email sent to ${user.email}`);
      await sendEmailVerificationEmail({ user, url });
    },
  },
  socialProviders: {
    ...(config.ENABLE_GOOGLE_AUTH
      ? {
          google: {
            clientId: config.GOOGLE_CLIENT_ID!,
            clientSecret: config.GOOGLE_CLIENT_SECRET!,
          },
        }
      : {}),
    ...(config.ENABLE_GITHUB_AUTH
      ? {
          github: {
            clientId: config.GITHUB_CLIENT_ID!,
            clientSecret: config.GITHUB_CLIENT_SECRET!,
          },
        }
      : {}),
  },
  plugins: [
    twoFactor(),
    ...(config.ENABLE_STRIPE_PAYMENT && stripeClient
      ? [
          stripe({
            stripeClient,
            stripeWebhookSecret: config.STRIPE_WEBHOOK_SECRET!,
            createCustomerOnSignUp: true,
            subscription: {
              authorizeReference: async ({ user, referenceId }) => {
                const resolvedReferenceId = referenceId ?? user.id;
                return resolvedReferenceId === user.id;
              },
              enabled: true,
              plans: STRIPE_PLANS,
            },
          }),
        ]
      : []),
  ],
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  logger: {
    disabled: false,
    disableColors: false,
    level: config.LOG_LEVEL,
    log: (level, message, ...args) => {
      logger.log({
        level,
        message,
        metadata: args,
        timestamp: new Date().toISOString(),
        service: "better-auth",
      });
    },
  },
});
