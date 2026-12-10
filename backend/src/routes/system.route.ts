import { Router, Request, Response } from "express";
import { z } from "zod";
import { registry } from "../lib/openapi.js";
import { HTTPSTATUS } from "../common/config/http.config.js";
import { asyncHandler } from "../middleware/async-handler.middleware.js";

/**
 * Router for system-related endpoints.
 */
const systemRoutes = Router();

const statusResponseSchema = registry.register(
  "StatusResponse",
  z.object({
    ok: z.boolean().openapi({ example: true }),
  }),
);

registry.registerPath({
  method: "get",
  path: "/status",
  summary: "Health check",
  tags: ["System"],
  responses: {
    200: {
      description: "Service is healthy",
      content: { "application/json": { schema: statusResponseSchema } },
    },
  },
});
systemRoutes.get("/",
  asyncHandler(async (_req: Request, res: Response) => {
    return res.status(HTTPSTATUS.OK).json({ ok: true });
  }),
);

export default systemRoutes;
