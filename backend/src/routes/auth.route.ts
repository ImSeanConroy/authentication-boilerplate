/**
 * OpenAPI documentation for the core Better Auth endpoints used by the app:
 * sign up / sign in (email and social), sessions, email verification and
 * password reset.
 *
 * These routes are served by Better Auth (`toNodeHandler(auth)` in index.ts),
 * so this file only registers their documentation — it defines no handlers.
 */
import { z } from "zod";
import {
  authenticated,
  jsonContent,
  redirectResponse,
  registry,
} from "../lib/openapi.js";
import {
  authUserSchema,
  redirectUrlResponseSchema,
  requestPasswordResetInputSchema,
  requestPasswordResetResponseSchema,
  resetPasswordInputSchema,
  sendVerificationEmailInputSchema,
  sessionResponseSchema,
  signInEmailInputSchema,
  signInSocialInputSchema,
  signUpEmailInputSchema,
  socialProviderSchema,
  statusResponseSchema,
  successResponseSchema,
} from "../common/schema/auth.schema.js";
import { errorResponses } from "../common/schema/common.schema.js";

const AUTH_BASE_PATH = "/auth";
const tags = ["Authentication"];

/* -------------------------------------------------------------------------- */
/*                              Sign up / sign in                             */
/* -------------------------------------------------------------------------- */

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/sign-up/email`,
  summary: "Register a new user with email and password",
  description:
    "Creates an account and sends a verification email. The user must verify their email before signing in, then sets their name and username on the profile setup page. Rate limited to 5 requests per minute.",
  tags,
  request: { body: { required: true, content: jsonContent(signUpEmailInputSchema) } },
  responses: {
    200: {
      description: "User registered successfully",
      content: jsonContent(
        z.object({
          user: authUserSchema,
          token: z.string().nullable().optional(),
        }),
      ),
    },
    ...errorResponses.badRequest,
    ...errorResponses.tooManyRequests,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/sign-in/email`,
  summary: "Sign in with email and password",
  description:
    "Signs in and sets the session cookie. If the user has 2FA enabled, the response is `{ twoFactorRedirect: true }` and sign-in must be completed via `/two-factor/verify-totp` or `/two-factor/verify-backup-code`. Unverified users get a 403 and a new verification email. Rate limited to 5 requests per 30 seconds.",
  tags,
  request: { body: { required: true, content: jsonContent(signInEmailInputSchema) } },
  responses: {
    200: {
      description: "Signed in successfully, or 2FA verification required",
      content: jsonContent(
        z.object({
          redirect: z.boolean().optional(),
          url: z.string().nullable().optional(),
          token: z.string().optional(),
          user: authUserSchema.optional(),
          twoFactorRedirect: z.boolean().optional(),
        }),
      ),
    },
    ...errorResponses.unauthorized,
    ...errorResponses.forbidden,
    ...errorResponses.tooManyRequests,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/sign-in/social`,
  summary: "Sign in with an OAuth provider",
  description:
    "Returns the provider's authorization URL. The browser is sent there and comes back through `/callback/{provider}`.",
  tags,
  request: { body: { required: true, content: jsonContent(signInSocialInputSchema) } },
  responses: {
    200: {
      description: "Authorization URL for the provider",
      content: jsonContent(redirectUrlResponseSchema),
    },
    ...errorResponses.badRequest,
  },
});

registry.registerPath({
  method: "get",
  path: `${AUTH_BASE_PATH}/callback/{provider}`,
  summary: "OAuth callback",
  description:
    "Redirect URI registered with Google/GitHub. Completes sign-in or account linking, sets the session cookie, then redirects to the original `callbackURL`. Called by the provider, not by the app directly.",
  tags,
  request: {
    params: z.object({ provider: socialProviderSchema }),
    query: z.object({
      code: z.string().optional(),
      state: z.string().optional(),
      error: z.string().optional(),
    }),
  },
  responses: {
    302: redirectResponse("Redirects to the callback URL (or the error callback URL on failure)"),
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/sign-out`,
  summary: "Sign out the current session",
  tags,
  security: authenticated,
  responses: {
    200: {
      description: "Signed out successfully",
      content: jsonContent(successResponseSchema),
    },
  },
});

registry.registerPath({
  method: "get",
  path: `${AUTH_BASE_PATH}/get-session`,
  summary: "Get the current active session and user",
  tags,
  security: authenticated,
  responses: {
    200: {
      description: "Current session (or null if unauthenticated)",
      content: jsonContent(sessionResponseSchema),
    },
  },
});

/* -------------------------------------------------------------------------- */
/*                             Email verification                             */
/* -------------------------------------------------------------------------- */

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/send-verification-email`,
  summary: "Resend the email verification link",
  tags,
  request: {
    body: { required: true, content: jsonContent(sendVerificationEmailInputSchema) },
  },
  responses: {
    200: { description: "Verification email sent", content: jsonContent(statusResponseSchema) },
    ...errorResponses.badRequest,
  },
});

registry.registerPath({
  method: "get",
  path: `${AUTH_BASE_PATH}/verify-email`,
  summary: "Verify an email address",
  description:
    "Target of the link in verification and change-email emails. Marks the email as verified, signs the user in, and redirects to `callbackURL` when provided (with `?error=...` on failure). Rate limited to 5 requests per minute.",
  tags,
  request: {
    query: z.object({
      token: z.string(),
      callbackURL: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Email verified (when no callbackURL is given)",
      content: jsonContent(statusResponseSchema),
    },
    302: redirectResponse("Redirects to callbackURL"),
    ...errorResponses.unauthorized,
    ...errorResponses.tooManyRequests,
  },
});

/* -------------------------------------------------------------------------- */
/*                               Password reset                               */
/* -------------------------------------------------------------------------- */

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/request-password-reset`,
  summary: "Send a password reset (or set password) email",
  description:
    "Always returns success so it can't be used to discover which emails are registered. When `redirectTo` contains `set-password`, a set-password email is sent instead (for social-only accounts).",
  tags,
  request: {
    body: { required: true, content: jsonContent(requestPasswordResetInputSchema) },
  },
  responses: {
    200: {
      description: "Request accepted",
      content: jsonContent(requestPasswordResetResponseSchema),
    },
    ...errorResponses.badRequest,
    ...errorResponses.tooManyRequests,
  },
});

registry.registerPath({
  method: "get",
  path: `${AUTH_BASE_PATH}/reset-password/{token}`,
  summary: "Password reset link",
  description:
    "Target of the link in the reset email. Validates the token and redirects to `callbackURL` with `?token=...`, or with `?error=INVALID_TOKEN` if it is invalid or expired.",
  tags,
  request: {
    params: z.object({ token: z.string() }),
    query: z.object({ callbackURL: z.string() }),
  },
  responses: {
    302: redirectResponse("Redirects to the frontend reset/set password page"),
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/reset-password`,
  summary: "Reset the password with a token",
  description: "Rate limited to 3 requests per minute.",
  tags,
  request: { body: { required: true, content: jsonContent(resetPasswordInputSchema) } },
  responses: {
    200: { description: "Password reset", content: jsonContent(statusResponseSchema) },
    ...errorResponses.badRequest,
    ...errorResponses.tooManyRequests,
  },
});
