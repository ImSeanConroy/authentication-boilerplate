import { Router } from "express";
import { z } from "zod";
import { HTTPSTATUS } from "../common/config/http.config.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../middleware/async-handler.middleware.js";
import { authenticated, registry } from "../lib/openapi.js";
import { errorResponses } from "../common/schema/common.schema.js";
import {
  authSessionSchema,
  authUserSchema,
} from "../common/schema/auth.schema.js";

const protectedRoutes = Router();

registry.registerPath({
  method: "get",
  path: "/protected/me",
  summary: "Get current user information",
  description:
    "Retrieves the authenticated user's profile and session information.",
  tags: ["User"],
  security: authenticated,
  responses: {
    200: {
      description: "User information retrieved successfully",
      content: {
        "application/json": {
          schema: z.object({
            message: z.string().openapi({ example: "Authenticated" }),
            user: authUserSchema,
            session: authSessionSchema,
          }),
        },
      },
    },
    ...errorResponses.unauthorized,
    ...errorResponses.tooManyRequests,
  },
});
protectedRoutes.get(
  "/me",
  requireAuth,
  asyncHandler(async (_req, res) => {
    const session = res.locals.session;

    return res.status(HTTPSTATUS.OK).json({
      message: "Authenticated",
      user: session.user,
      session: session.session,
    });
  }),
);

export default protectedRoutes;
