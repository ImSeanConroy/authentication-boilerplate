import {
  extendZodWithOpenApi,
  OpenAPIRegistry,
} from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

export const registry = new OpenAPIRegistry();

export const cookieAuth = registry.registerComponent(
  "securitySchemes",
  "cookieAuth",
  {
    type: "apiKey",
    in: "cookie",
    name: "better-auth.session_token",
    description: "Session token cookie set by Better Auth",
  },
);

export const bearerAuth = registry.registerComponent(
  "securitySchemes",
  "bearerAuth",
  {
    type: "http",
    scheme: "bearer",
    description: "Bearer token from a Better Auth session",
  },
);

export const authenticated = [
  { [cookieAuth.name]: [] },
  { [bearerAuth.name]: [] },
];

export const jsonContent = <T extends z.ZodType>(schema: T) => ({
  "application/json": { schema },
});

export const redirectResponse = (description: string) => ({
  description,
  headers: {
    Location: {
      description: "Redirect target",
      schema: { type: "string" as const },
    },
  },
});
