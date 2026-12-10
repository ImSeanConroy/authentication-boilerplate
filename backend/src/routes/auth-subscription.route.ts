/**
 * OpenAPI documentation for the Better Auth Stripe plugin endpoints.
 * Only available when ENABLE_STRIPE_PAYMENT is set.
 *
 * These routes are served by Better Auth (`toNodeHandler(auth)` in index.ts),
 * so this file only registers their documentation — it defines no handlers.
 */
import { z } from "zod";
import {
  authenticated,
  jsonContent,
  registry,
} from "../lib/openapi.js";
import {
  billingPortalInputSchema,
  redirectUrlResponseSchema,
  subscriptionCancelInputSchema,
  subscriptionRestoreInputSchema,
  subscriptionSchema,
  subscriptionUpgradeInputSchema,
  successResponseSchema,
} from "../common/schema/auth.schema.js";
import { errorResponses } from "../common/schema/common.schema.js";

const AUTH_BASE_PATH = "/auth";
const tags = ["Subscriptions"];

const subscriptionErrors = {
  ...errorResponses.badRequest,
  ...errorResponses.unauthorized,
  ...errorResponses.forbidden,
};

registry.registerPath({
  method: "get",
  path: `${AUTH_BASE_PATH}/subscription/list`,
  summary: "List the user's subscriptions",
  description: "Each subscription includes the plan's `limits` (e.g. task limit) and `priceId`.",
  tags,
  security: authenticated,
  request: {
    query: z.object({
      referenceId: z.string().optional().openapi({ description: "Defaults to the current user's ID" }),
    }),
  },
  responses: {
    200: { description: "Subscriptions", content: jsonContent(z.array(subscriptionSchema)) },
    ...subscriptionErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/subscription/upgrade`,
  summary: "Subscribe or change plan",
  description:
    "Creates a Stripe Checkout session for a new subscription, or a billing portal session to change an existing one. Returns the URL to redirect to.",
  tags,
  security: authenticated,
  request: { body: { required: true, content: jsonContent(subscriptionUpgradeInputSchema) } },
  responses: {
    200: {
      description: "Stripe Checkout or billing portal URL",
      content: jsonContent(redirectUrlResponseSchema),
    },
    ...subscriptionErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/subscription/cancel`,
  summary: "Cancel a subscription",
  description:
    "Returns a Stripe billing portal URL where the user confirms the cancellation. The subscription stays active until the end of the billing period.",
  tags,
  security: authenticated,
  request: { body: { required: true, content: jsonContent(subscriptionCancelInputSchema) } },
  responses: {
    200: { description: "Billing portal URL", content: jsonContent(redirectUrlResponseSchema) },
    ...subscriptionErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/subscription/restore`,
  summary: "Restore a cancelled subscription",
  description: "Undoes a pending cancellation before the billing period ends.",
  tags,
  security: authenticated,
  request: { body: { required: false, content: jsonContent(subscriptionRestoreInputSchema) } },
  responses: {
    200: { description: "Restored subscription", content: jsonContent(subscriptionSchema) },
    ...subscriptionErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/subscription/billing-portal`,
  summary: "Open the Stripe billing portal",
  tags,
  security: authenticated,
  request: { body: { required: false, content: jsonContent(billingPortalInputSchema) } },
  responses: {
    200: { description: "Billing portal URL", content: jsonContent(redirectUrlResponseSchema) },
    ...subscriptionErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/stripe/webhook`,
  summary: "Stripe webhook",
  description:
    "Receives subscription events from Stripe (checkout completed, subscription updated/deleted). Requires a valid `stripe-signature` header signed with STRIPE_WEBHOOK_SECRET. Called by Stripe, not by the app.",
  tags,
  request: {
    headers: z.object({ "stripe-signature": z.string() }),
    body: {
      required: true,
      content: jsonContent(
        z.record(z.string(), z.unknown()).openapi({ description: "Stripe event payload" }),
      ),
    },
  },
  responses: {
    200: { description: "Event processed", content: jsonContent(successResponseSchema) },
    ...errorResponses.badRequest,
  },
});
