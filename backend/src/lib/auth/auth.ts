import { betterAuth } from "better-auth";
import { z } from "zod";
import { admin, twoFactor, username } from "better-auth/plugins";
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
import sendSubscriptionStartedEmail from "../email/subscription-started-email.js";
import sendSubscriptionCancelledEmail from "../email/subscription-cancelled-email.js";
import sendSubscriptionUpdatedEmail from "../email/subscription-updated-email.js";
import { logger } from "../../common/config/logger.config.js";
import {
  BIO_MAX_LENGTH,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  isValidUsername,
} from "./username.js";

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

const withGreetingName = <T extends { name: string }>(user: T): T => ({
  ...user,
  name: user.name || "there",
});

export const auth = betterAuth({
  baseURL: config.BACKEND_URL,
  secret: config.SECRET,
  trustedOrigins: config.TRUSTED_ORIGINS,
  user: {
    additionalFields: {
      onboarded: {
        type: "boolean",
        defaultValue: false,
      },
      bio: {
        type: "string",
        required: false,
        validator: { input: z.string().trim().max(BIO_MAX_LENGTH) },
      },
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
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      const recipient = withGreetingName(user);
      if (url.includes("set-password")) {
        logger.info(`Set password requested for user ${user.email}`);
        await sendSetPasswordEmail({ user: recipient, url });
      } else {
        logger.info(`Password reset requested for user ${user.email}`);
        await sendPasswordResetEmail({ user: recipient, url });
      }
    },
  },
  emailVerification: {
    autoSignInAfterVerification: true,
    sendOnSignUp: true,
    sendVerificationEmail: async ({ user, url }) => {
      logger.info(`Sign up verification email sent to ${user.email}`);
      await sendEmailVerificationEmail({ user: withGreetingName(user), url });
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
    admin({
      defaultRole: "user",
      adminRoles: ["admin"],
      adminUserIds: config.ADMIN_USER_IDS,
      impersonationSessionDuration: 60 * 60,
      bannedUserMessage:
        "Your account has been suspended. Please contact support if you believe this is a mistake.",
    }),
    username({
      minUsernameLength: USERNAME_MIN_LENGTH,
      maxUsernameLength: USERNAME_MAX_LENGTH,
      usernameValidator: isValidUsername,
    }),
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
            onSubscriptionComplete: async ({
              plan,
              user,
            }: {
              plan: { name: string };
              user: { email: string; name?: string | null };
            }) => {
              logger.info(`Subscription started: plan=${plan.name} user=${user.email}`, { context: "Stripe" });
              await sendSubscriptionStartedEmail({
                user: { email: user.email, name: user.name ?? "there" },
                plan: plan.name,
              });
            },
            onSubscriptionUpdate: async ({
              newPlan,
              subscription,
              user,
            }: {
              newPlan: { name: string };
              subscription: { plan?: string | null };
              user: { email: string; name?: string | null };
            }) => {
              const oldPlan = subscription.plan ?? "unknown";
              logger.info(`Subscription updated: ${oldPlan} → ${newPlan.name} user=${user.email}`, { context: "Stripe" });
              await sendSubscriptionUpdatedEmail({
                user: { email: user.email, name: user.name ?? "there" },
                oldPlan,
                newPlan: newPlan.name,
              });
            },
            onSubscriptionCancel: async ({
              subscription,
              stripeSubscription,
              user,
            }: {
              subscription: { plan?: string | null; periodEnd?: Date | null };
              stripeSubscription: Stripe.Subscription;
              user: { email: string; name?: string | null };
            }) => {
              const itemPeriodEnd = stripeSubscription.items?.data?.[0]?.current_period_end;
              const periodEnd = itemPeriodEnd
                ? new Date(itemPeriodEnd * 1000)
                : subscription.periodEnd
                  ? new Date(subscription.periodEnd)
                  : new Date();
              logger.info(`Subscription cancelled: plan=${subscription.plan} user=${user.email} periodEnd=${periodEnd.toISOString()}`, { context: "Stripe" });
              await sendSubscriptionCancelledEmail({
                user: { email: user.email, name: user.name ?? "there" },
                plan: subscription.plan ?? "unknown",
                periodEnd,
              });
            },
          }),
        ]
      : []),
  ],
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      // Stricter limits on sensitive auth endpoints
      "/sign-in/email":   { window: 30, max: 5  },
      "/sign-up/email":   { window: 60, max: 5  },
      "/request-password-reset": { window: 60, max: 3  },
      "/is-username-available": { window: 60, max: 20 },
      "/reset-password":  { window: 60, max: 3  },
      "/verify-email":    { window: 60, max: 5  },
      // No rate limit on read-only session checks
      "/get-session": false,
    },
  },
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  logger: {
    disabled: false,
    disableColors: false,
    level: (["error", "warn", "info", "debug"].includes(config.LOG_LEVEL)
      ? config.LOG_LEVEL
      : "info") as "error" | "warn" | "info" | "debug",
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
