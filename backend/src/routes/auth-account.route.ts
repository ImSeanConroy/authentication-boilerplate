/**
 * OpenAPI documentation for Better Auth account endpoints used by the app's
 * settings screens: profile, email, password, account deletion, sessions and
 * linked social accounts.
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
  authSessionSchema,
  changeEmailInputSchema,
  changePasswordInputSchema,
  deleteUserInputSchema,
  deleteUserResponseSchema,
  isUsernameAvailableInputSchema,
  isUsernameAvailableResponseSchema,
  linkSocialInputSchema,
  linkedAccountSchema,
  redirectUrlResponseSchema,
  revokeSessionInputSchema,
  statusResponseSchema,
  tokenUserResponseSchema,
  unlinkAccountInputSchema,
  updateUserInputSchema,
} from "../common/schema/auth.schema.js";
import { errorResponses } from "../common/schema/common.schema.js";

const AUTH_BASE_PATH = "/auth";

const accountErrors = {
  ...errorResponses.badRequest,
  ...errorResponses.unauthorized,
};

/* -------------------------------------------------------------------------- */
/*                                   Account                                  */
/* -------------------------------------------------------------------------- */

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/update-user`,
  summary: "Update the current user's profile",
  description:
    "Updates profile fields such as name, image, username, bio and the onboarding flag. Usernames are lowercased, must be 3-30 letters, numbers, underscores or dots, and must be unique.",
  tags: ["Account"],
  security: authenticated,
  request: { body: { required: true, content: jsonContent(updateUserInputSchema) } },
  responses: {
    200: { description: "Profile updated", content: jsonContent(statusResponseSchema) },
    ...accountErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/is-username-available`,
  summary: "Check whether a username is free",
  description: "Returns `available: false` if another account already uses the username. Invalid usernames return 422.",
  tags: ["Account"],
  request: { body: { required: true, content: jsonContent(isUsernameAvailableInputSchema) } },
  responses: {
    200: { description: "Availability", content: jsonContent(isUsernameAvailableResponseSchema) },
    ...errorResponses.badRequest,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/change-email`,
  summary: "Change the current user's email",
  description:
    "Sends a confirmation link to the current email. The change is applied once it is confirmed via `/verify-email`.",
  tags: ["Account"],
  security: authenticated,
  request: { body: { required: true, content: jsonContent(changeEmailInputSchema) } },
  responses: {
    200: { description: "Confirmation email sent", content: jsonContent(statusResponseSchema) },
    ...accountErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/change-password`,
  summary: "Change the current user's password",
  tags: ["Account"],
  security: authenticated,
  request: { body: { required: true, content: jsonContent(changePasswordInputSchema) } },
  responses: {
    200: {
      description: "Password changed. `token` is the new session token when other sessions were revoked.",
      content: jsonContent(tokenUserResponseSchema),
    },
    ...accountErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/delete-user`,
  summary: "Request account deletion",
  description:
    "Sends a confirmation email. The account is deleted when the user follows the link to `/delete-user/callback`.",
  tags: ["Account"],
  security: authenticated,
  request: { body: { required: false, content: jsonContent(deleteUserInputSchema) } },
  responses: {
    200: {
      description: "Verification email sent (or user deleted when a valid token was supplied)",
      content: jsonContent(deleteUserResponseSchema),
    },
    ...accountErrors,
  },
});

registry.registerPath({
  method: "get",
  path: `${AUTH_BASE_PATH}/delete-user/callback`,
  summary: "Confirm account deletion",
  description: "Target of the link in the delete-account email. Deletes the user and their data.",
  tags: ["Account"],
  security: authenticated,
  request: {
    query: z.object({
      token: z.string(),
      callbackURL: z.string().optional(),
    }),
  },
  responses: {
    200: { description: "User deleted", content: jsonContent(deleteUserResponseSchema) },
    302: redirectResponse("Redirects to callbackURL after deletion"),
    ...accountErrors,
  },
});

/* -------------------------------------------------------------------------- */
/*                                  Sessions                                  */
/* -------------------------------------------------------------------------- */

registry.registerPath({
  method: "get",
  path: `${AUTH_BASE_PATH}/list-sessions`,
  summary: "List the current user's active sessions",
  tags: ["Sessions"],
  security: authenticated,
  responses: {
    200: { description: "Active sessions", content: jsonContent(z.array(authSessionSchema)) },
    ...errorResponses.unauthorized,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/revoke-session`,
  summary: "Revoke one of the current user's sessions",
  tags: ["Sessions"],
  security: authenticated,
  request: { body: { required: true, content: jsonContent(revokeSessionInputSchema) } },
  responses: {
    200: { description: "Session revoked", content: jsonContent(statusResponseSchema) },
    ...accountErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/revoke-other-sessions`,
  summary: "Revoke all sessions except the current one",
  tags: ["Sessions"],
  security: authenticated,
  responses: {
    200: { description: "Other sessions revoked", content: jsonContent(statusResponseSchema) },
    ...errorResponses.unauthorized,
  },
});

/* -------------------------------------------------------------------------- */
/*                              Linked accounts                               */
/* -------------------------------------------------------------------------- */

registry.registerPath({
  method: "get",
  path: `${AUTH_BASE_PATH}/list-accounts`,
  summary: "List the current user's linked accounts",
  description:
    "Includes the `credential` (email/password) account when the user has a password, plus any linked social accounts.",
  tags: ["Linked Accounts"],
  security: authenticated,
  responses: {
    200: { description: "Linked accounts", content: jsonContent(z.array(linkedAccountSchema)) },
    ...errorResponses.unauthorized,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/link-social`,
  summary: "Link a social account",
  description:
    "Returns the provider's authorization URL. The provider redirects back through `/callback/{provider}`, which links the account.",
  tags: ["Linked Accounts"],
  security: authenticated,
  request: { body: { required: true, content: jsonContent(linkSocialInputSchema) } },
  responses: {
    200: { description: "Authorization URL for the provider", content: jsonContent(redirectUrlResponseSchema) },
    ...accountErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/unlink-account`,
  summary: "Unlink a social account",
  description: "Fails if it is the user's only remaining sign-in method.",
  tags: ["Linked Accounts"],
  security: authenticated,
  request: { body: { required: true, content: jsonContent(unlinkAccountInputSchema) } },
  responses: {
    200: { description: "Account unlinked", content: jsonContent(statusResponseSchema) },
    ...accountErrors,
  },
});
