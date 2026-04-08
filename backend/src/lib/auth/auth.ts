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

const hasGoogleOAuth =
  !!config.GOOGLE_CLIENT_ID && !!config.GOOGLE_CLIENT_SECRET;
const hasGithubOAuth =
  !!config.GITHUB_CLIENT_ID && !!config.GITHUB_CLIENT_SECRET;
const stripeSecretKey = config.STRIPE_SECRET_KEY;
const stripeWebhookSecret = config.STRIPE_WEBHOOK_SECRET;
const hasStripe =
  !!stripeSecretKey &&
  !!stripeWebhookSecret &&
  !!config.STRIPE_BASIC_PRICE_ID &&
  !!config.STRIPE_PRO_PRICE_ID;

const stripeClient = new Stripe(stripeSecretKey!, {
  apiVersion: "2026-02-25.clover",
});

export const auth = betterAuth({
  baseURL: config.BETTER_AUTH_URL,
  secret: config.BETTER_AUTH_SECRET,
  trustedOrigins: config.TRUSTED_ORIGINS,
  user: {
    changeEmail: {
      enabled: true,
      sendChangeEmailConfirmation: async ({ user, url, newEmail }) => {
        await sendChangeEmailConfirmationEmail({
          user,
          newEmail,
          url,
        });
      },
    },
    deleteUser: {
      enabled: true,
      sendDeleteAccountVerification: async ({ user, url }) => {
        await sendDeleteAccountVerificationEmail({
          user,
          url,
        });
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      if (url.includes("set-password")) {
        await sendSetPasswordEmail({ user, url });
      } else {
        await sendPasswordResetEmail({ user, url });
      }
    },
  },
  emailVerification: {
    autoSignInAfterVerification: true,
    sendOnSignUp: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmailVerificationEmail({ user, url });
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
  plugins: [
    twoFactor(),
    ...(hasStripe
      ? [
          stripe({
            stripeClient,
            stripeWebhookSecret: stripeWebhookSecret!,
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
});
