import { z } from "zod";
import { registry } from "../../lib/openapi.js";

export const errorResponseSchema = registry.register(
  "ErrorResponse",
  z.object({
    message: z.string().openapi({ example: "Authentication required" }),
    errorCode: z.string().optional().openapi({ example: "ACCESS_UNAUTHORIZED" }),
    path: z.string().optional(),
    method: z.string().optional(),
  }),
);

export const validationErrorResponseSchema = registry.register(
  "ValidationErrorResponse",
  errorResponseSchema.extend({
    errors: z.array(z.record(z.string(), z.unknown())).optional(),
  }),
);

export const messageResponseSchema = registry.register(
  "MessageResponse",
  z.object({
    message: z.string(),
  }),
);

const errorContent = { "application/json": { schema: errorResponseSchema } };

/** Shared error responses, spread into a path's `responses`. */
export const errorResponses = {
  badRequest: {
    400: {
      description: "Invalid request",
      content: { "application/json": { schema: validationErrorResponseSchema } },
    },
  },
  unauthorized: {
    401: { description: "Missing or invalid authentication", content: errorContent },
  },
  forbidden: {
    403: { description: "Not allowed to access this resource", content: errorContent },
  },
  notFound: {
    404: { description: "Resource not found", content: errorContent },
  },
  tooManyRequests: {
    429: { description: "Too many requests" },
  },
} as const;
