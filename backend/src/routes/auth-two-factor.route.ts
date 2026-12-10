/**
 * OpenAPI documentation for the Better Auth two-factor (TOTP) endpoints.
 *
 * These routes are served by Better Auth (`toNodeHandler(auth)` in index.ts),
 * so this file only registers their documentation — it defines no handlers.
 */
import {
  authenticated,
  jsonContent,
  registry,
} from "../lib/openapi.js";
import {
  statusResponseSchema,
  tokenUserResponseSchema,
  twoFactorEnableInputSchema,
  twoFactorEnableResponseSchema,
  twoFactorPasswordInputSchema,
  verifyBackupCodeInputSchema,
  verifyTotpInputSchema,
} from "../common/schema/auth.schema.js";
import { errorResponses } from "../common/schema/common.schema.js";

const TWO_FACTOR_BASE_PATH = "/auth/two-factor";
const tags = ["Two-Factor"];

const twoFactorErrors = {
  ...errorResponses.badRequest,
  ...errorResponses.unauthorized,
};

registry.registerPath({
  method: "post",
  path: `${TWO_FACTOR_BASE_PATH}/enable`,
  summary: "Start enabling 2FA",
  description:
    "Verifies the password and returns a TOTP URI (shown as a QR code) and backup codes. 2FA becomes active once the first code is confirmed with `/two-factor/verify-totp`.",
  tags,
  security: authenticated,
  request: { body: { required: true, content: jsonContent(twoFactorEnableInputSchema) } },
  responses: {
    200: { description: "TOTP URI and backup codes", content: jsonContent(twoFactorEnableResponseSchema) },
    ...twoFactorErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${TWO_FACTOR_BASE_PATH}/disable`,
  summary: "Disable 2FA",
  tags,
  security: authenticated,
  request: { body: { required: true, content: jsonContent(twoFactorPasswordInputSchema) } },
  responses: {
    200: { description: "2FA disabled", content: jsonContent(statusResponseSchema) },
    ...twoFactorErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${TWO_FACTOR_BASE_PATH}/verify-totp`,
  summary: "Verify a TOTP code",
  description:
    "Completes a sign-in that returned `twoFactorRedirect: true` (using the temporary 2FA cookie), or confirms setup after `/two-factor/enable`.",
  tags,
  request: { body: { required: true, content: jsonContent(verifyTotpInputSchema) } },
  responses: {
    200: { description: "Code accepted; session issued", content: jsonContent(tokenUserResponseSchema) },
    ...twoFactorErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${TWO_FACTOR_BASE_PATH}/verify-backup-code`,
  summary: "Sign in with a backup code",
  description: "Completes a 2FA sign-in with a single-use backup code instead of a TOTP code.",
  tags,
  request: { body: { required: true, content: jsonContent(verifyBackupCodeInputSchema) } },
  responses: {
    200: { description: "Code accepted; session issued", content: jsonContent(tokenUserResponseSchema) },
    ...twoFactorErrors,
  },
});
