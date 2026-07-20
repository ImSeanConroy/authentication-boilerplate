import type { Express, Request, Response } from "express";
import swaggerJsdoc, { Options } from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { config } from "./app.config.js";

export const SWAGGER_DOCS_PATH = `${config.BASE_PATH}/docs`;
export const SWAGGER_JSON_PATH = `${SWAGGER_DOCS_PATH}.json`;

export const swaggerOptions: Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Authentication SaaS API",
      version: "0.1.0",
      description: "API documentation for the Authentication SaaS platform built with Express, PostgreSQL, and Better Auth.",
      contact: {
        name: "Sean Conroy",
      },
      license: {
        name: "MIT",
      },
    },
    servers: [
      {
        url: config.BASE_PATH,
        description: `${config.NODE_ENV} server`,
      },
    ],
    tags: [
      { name: "Task", description: "Create, read, update, and delete tasks." },
      { name: "System", description: "Health and operational endpoints." },
      { name: "User", description: "Authenticated user information." },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Bearer token from Better Auth session",
        },
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "better-auth.session_token",
          description: "Session token cookie set by Better Auth",
        },
      },
      schemas: {
        Task: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid", description: "Task ID" },
            userId: { type: "string", format: "uuid", description: "Owner user ID" },
            title: { type: "string", minLength: 1, maxLength: 255 },
            description: { type: "string", nullable: true },
            completed: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
          required: ["id", "userId", "title", "completed", "createdAt", "updatedAt"],
        },
        User: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            email: { type: "string", format: "email" },
            name: { type: "string", nullable: true },
            image: { type: "string", nullable: true },
            emailVerified: { type: "boolean" },
            twoFactorEnabled: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
          required: ["id", "email", "emailVerified", "createdAt", "updatedAt"],
        },
        CreateTaskRequest: {
          type: "object",
          required: ["title"],
          properties: {
            title: { type: "string", minLength: 1, maxLength: 255, example: "Buy groceries" },
            description: { type: "string", maxLength: 1000, nullable: true, example: "Milk, eggs, and bread" },
          },
        },
        UpdateTaskRequest: {
          type: "object",
          properties: {
            title: { type: "string", minLength: 1, maxLength: 255 },
            description: { type: "string", maxLength: 1000, nullable: true },
            completed: { type: "boolean" },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            message: { type: "string", example: "Authentication required" },
            errorCode: { type: "string", example: "ACCESS_UNAUTHORIZED" },
            statusCode: { type: "integer", example: 401 },
          },
          required: ["message"],
        },
        StatusResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
          },
          required: ["ok"],
        },
      },
    },
    security: [{ bearerAuth: [] }, { cookieAuth: [] }],
  },
  apis: ["./src/routes/*.ts"],
};

export const specs = swaggerJsdoc(swaggerOptions);

export const registerSwagger = (app: Express): void => {
  if (config.NODE_ENV === "production") {
    return;
  }

  app.get(SWAGGER_JSON_PATH, (_req: Request, res: Response) => {
    res.status(200).json(specs);
  });

  app.use(
    SWAGGER_DOCS_PATH,
    swaggerUi.serve,
    swaggerUi.setup(specs, {
      explorer: true,
      swaggerOptions: {
        url: SWAGGER_JSON_PATH,
        persistAuthorization: true,
      },
    })
  );
};