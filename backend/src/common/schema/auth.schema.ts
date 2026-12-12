import { z } from "zod";
import { registry } from "../../lib/openapi.js";
import {
  BIO_MAX_LENGTH,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
} from "../../lib/auth/username.js";

export const authUserSchema = registry.register(
  "AuthUser",
  z.object({
    id: z.string(),
    email: z.email(),
    name: z.string(),
    image: z.string().nullable().optional(),
    emailVerified: z.boolean(),
    twoFactorEnabled: z.boolean().nullable().optional(),
    onboarded: z.boolean(),
    username: z.string().nullable().optional(),
    displayUsername: z.string().nullable().optional(),
    bio: z.string().nullable().optional(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  }),
);

export const authSessionSchema = registry.register(
  "AuthSession",
  z.object({
    id: z.string(),
    userId: z.string(),
    token: z.string(),
    expiresAt: z.iso.datetime(),
    ipAddress: z.string().nullable().optional(),
    userAgent: z.string().nullable().optional(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  }),
);

export const signUpEmailInputSchema = registry.register(
  "SignUpEmailInput",
  z.object({
    name: z.string().trim().openapi({
      description: "The app sends an empty name; it is set on the profile setup page.",
    }),
    email: z.email(),
    password: z.string().min(8),
    image: z.url().optional(),
    callbackURL: z.string().optional(),
  }),
);

export const signInEmailInputSchema = registry.register(
  "SignInEmailInput",
  z.object({
    email: z.email(),
    password: z.string().min(1),
    rememberMe: z.boolean().optional(),
    callbackURL: z.string().optional(),
  }),
);

export const sessionResponseSchema = registry.register(
  "SessionResponse",
  z
    .object({
      user: authUserSchema,
      session: authSessionSchema,
    })
    .nullable(),
);

export const successResponseSchema = registry.register(
  "SuccessResponse",
  z.object({
    success: z.boolean(),
  }),
);

export const statusResponseSchema = registry.register(
  "AuthStatusResponse",
  z.object({
    status: z.boolean().openapi({ example: true }),
  }),
);

export const redirectUrlResponseSchema = registry.register(
  "RedirectUrlResponse",
  z.object({
    url: z.string().openapi({
      description: "URL to send the browser to (OAuth provider, Stripe Checkout, or billing portal)",
    }),
    redirect: z.boolean(),
  }),
);

export const tokenUserResponseSchema = registry.register(
  "TokenUserResponse",
  z.object({
    token: z.string().nullable(),
    user: authUserSchema,
  }),
);

export const socialProviderSchema = z
  .enum(["google", "github"])
  .openapi({
    description:
      "OAuth provider. Only providers enabled via ENABLE_GOOGLE_AUTH / ENABLE_GITHUB_AUTH are available.",
    example: "google",
  });

/* ---------------------------- Sign in / sign up --------------------------- */

export const signInSocialInputSchema = registry.register(
  "SignInSocialInput",
  z.object({
    provider: socialProviderSchema,
    callbackURL: z.string().optional().openapi({
      description: "Where to redirect after a successful sign-in",
    }),
    newUserCallbackURL: z.string().optional(),
    errorCallbackURL: z.string().optional(),
    disableRedirect: z.boolean().optional(),
    scopes: z.array(z.string()).optional(),
  }),
);

/* -------------------------- Email & password flows ------------------------ */

export const sendVerificationEmailInputSchema = registry.register(
  "SendVerificationEmailInput",
  z.object({
    email: z.email(),
    callbackURL: z.string().optional(),
  }),
);

export const requestPasswordResetInputSchema = registry.register(
  "RequestPasswordResetInput",
  z.object({
    email: z.email(),
    redirectTo: z.string().optional().openapi({
      description:
        "Frontend page to land on with `?token=...` (or `?error=INVALID_TOKEN`). The app uses /reset-password and /set-password.",
    }),
  }),
);

export const requestPasswordResetResponseSchema = registry.register(
  "RequestPasswordResetResponse",
  z.object({
    status: z.boolean(),
    message: z.string().openapi({
      example: "If this email exists in our system, check your email for the reset link",
    }),
  }),
);

export const resetPasswordInputSchema = registry.register(
  "ResetPasswordInput",
  z.object({
    newPassword: z.string().min(8),
    token: z.string(),
  }),
);

/* ------------------------------ Account updates --------------------------- */

export const updateUserInputSchema = registry.register(
  "UpdateUserInput",
  z.object({
    name: z.string().optional(),
    image: z.string().nullable().optional(),
    onboarded: z.boolean().optional(),
    username: z.string().min(USERNAME_MIN_LENGTH).max(USERNAME_MAX_LENGTH).optional(),
    displayUsername: z.string().optional(),
    bio: z.string().max(BIO_MAX_LENGTH).nullable().optional(),
  }),
);

export const isUsernameAvailableInputSchema = registry.register(
  "IsUsernameAvailableInput",
  z.object({ username: z.string() }),
);

export const isUsernameAvailableResponseSchema = registry.register(
  "IsUsernameAvailableResponse",
  z.object({ available: z.boolean() }),
);

export const changeEmailInputSchema = registry.register(
  "ChangeEmailInput",
  z.object({
    newEmail: z.email(),
    callbackURL: z.string().optional(),
  }),
);

export const changePasswordInputSchema = registry.register(
  "ChangePasswordInput",
  z.object({
    currentPassword: z.string(),
    newPassword: z.string().min(8),
    revokeOtherSessions: z.boolean().optional(),
  }),
);

export const deleteUserInputSchema = registry.register(
  "DeleteUserInput",
  z.object({
    password: z.string().optional(),
    token: z.string().optional(),
    callbackURL: z.string().optional(),
  }),
);

export const deleteUserResponseSchema = registry.register(
  "DeleteUserResponse",
  z.object({
    success: z.boolean(),
    message: z.string().openapi({ example: "Verification email sent" }),
  }),
);

/* ---------------------------- Sessions & accounts ------------------------- */

export const revokeSessionInputSchema = registry.register(
  "RevokeSessionInput",
  z.object({
    token: z.string(),
  }),
);

export const linkedAccountSchema = registry.register(
  "LinkedAccount",
  z.object({
    id: z.string(),
    providerId: z.string().openapi({ example: "credential" }),
    accountId: z.string(),
    userId: z.string(),
    scopes: z.array(z.string()),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  }),
);

export const linkSocialInputSchema = registry.register(
  "LinkSocialInput",
  z.object({
    provider: socialProviderSchema,
    callbackURL: z.string().optional(),
    errorCallbackURL: z.string().optional(),
    disableRedirect: z.boolean().optional(),
    scopes: z.array(z.string()).optional(),
  }),
);

export const unlinkAccountInputSchema = registry.register(
  "UnlinkAccountInput",
  z.object({
    providerId: z.string(),
    accountId: z.string().optional(),
  }),
);

/* -------------------------------- Two-factor ------------------------------ */

export const twoFactorPasswordInputSchema = registry.register(
  "TwoFactorPasswordInput",
  z.object({
    password: z.string(),
  }),
);

export const twoFactorEnableInputSchema = registry.register(
  "TwoFactorEnableInput",
  twoFactorPasswordInputSchema.extend({
    issuer: z.string().optional(),
  }),
);

export const twoFactorEnableResponseSchema = registry.register(
  "TwoFactorEnableResponse",
  z.object({
    totpURI: z.string().openapi({ description: "otpauth:// URI to render as a QR code" }),
    backupCodes: z.array(z.string()),
  }),
);

export const verifyTotpInputSchema = registry.register(
  "VerifyTotpInput",
  z.object({
    code: z.string().openapi({ example: "012345" }),
    trustDevice: z.boolean().optional(),
  }),
);

export const verifyBackupCodeInputSchema = registry.register(
  "VerifyBackupCodeInput",
  z.object({
    code: z.string(),
    trustDevice: z.boolean().optional(),
    disableSession: z.boolean().optional(),
  }),
);

/* ------------------------------ Subscriptions ----------------------------- */

export const subscriptionSchema = registry.register(
  "Subscription",
  z.object({
    id: z.string(),
    plan: z.string().openapi({ example: "pro" }),
    referenceId: z.string(),
    stripeCustomerId: z.string().nullable().optional(),
    stripeSubscriptionId: z.string().nullable().optional(),
    status: z
      .string()
      .nullable()
      .optional()
      .openapi({ example: "active", description: "Stripe status, e.g. active, trialing, canceled, incomplete" }),
    periodStart: z.iso.datetime().nullable().optional(),
    periodEnd: z.iso.datetime().nullable().optional(),
    trialStart: z.iso.datetime().nullable().optional(),
    trialEnd: z.iso.datetime().nullable().optional(),
    cancelAtPeriodEnd: z.boolean().nullable().optional(),
    cancelAt: z.iso.datetime().nullable().optional(),
    canceledAt: z.iso.datetime().nullable().optional(),
    endedAt: z.iso.datetime().nullable().optional(),
    seats: z.number().int().nullable().optional(),
    billingInterval: z.string().nullable().optional(),
    limits: z.record(z.string(), z.number()).optional().openapi({ example: { tasks: 50 } }),
    priceId: z.string().optional(),
  }),
);

export const subscriptionUpgradeInputSchema = registry.register(
  "SubscriptionUpgradeInput",
  z.object({
    plan: z.string().openapi({ example: "pro" }),
    annual: z.boolean().optional(),
    referenceId: z.string().optional(),
    subscriptionId: z.string().optional(),
    successUrl: z.string().optional(),
    cancelUrl: z.string().optional(),
    returnUrl: z.string().optional(),
    scheduleAtPeriodEnd: z.boolean().optional(),
    disableRedirect: z.boolean().optional(),
  }),
);

export const subscriptionCancelInputSchema = registry.register(
  "SubscriptionCancelInput",
  z.object({
    returnUrl: z.string(),
    referenceId: z.string().optional(),
    subscriptionId: z.string().optional(),
    disableRedirect: z.boolean().optional(),
  }),
);

export const subscriptionRestoreInputSchema = registry.register(
  "SubscriptionRestoreInput",
  z.object({
    referenceId: z.string().optional(),
    subscriptionId: z.string().optional(),
  }),
);

export const billingPortalInputSchema = registry.register(
  "BillingPortalInput",
  z.object({
    returnUrl: z.string().optional(),
    referenceId: z.string().optional(),
    disableRedirect: z.boolean().optional(),
  }),
);
