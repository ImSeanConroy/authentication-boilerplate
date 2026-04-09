import dotenv from "dotenv";
dotenv.config();

import express, { NextFunction, Request, Response } from "express";
import { toNodeHandler } from "better-auth/node";
import cors from "cors";

import { config } from "./common/config/app.config.js";
import { HTTPSTATUS } from "./common/config/http.config.js";
import { auth } from "./lib/auth/auth.js";
import { asyncHandler } from "./middleware/async-handler.middleware.js";
import { errorHandler } from "./middleware/error-handler.middleware.js";
import protectedRoutes from "./routes/protected.route.js";
import { taskRoutes } from "./routes/index.js";
import { logger } from "./common/config/logger.config.js";

const app = express();
const BASE_PATH = config.BASE_PATH;
const trustedOrigins = config.TRUSTED_ORIGINS;

logger.info("Starting application", {
  context: "Application",
  environment: config.NODE_ENV,
  port: config.PORT,
});

// ---------------------------
// Middleware
// ---------------------------

app.use(
  cors({
    origin: trustedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
);

app.all(`${BASE_PATH}/auth/*splat`, toNodeHandler(auth));

// Parse JSON and URL-encoded bodies for all other routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---------------------------
// Routes
// ---------------------------


app.use(`${BASE_PATH}/tasks`, taskRoutes);
app.use(`${BASE_PATH}/protected`, protectedRoutes);

// Health check endpoint
app.get(
  `${BASE_PATH}/health`,
  asyncHandler(async (_req: Request, res: Response, _next: NextFunction) => {
    return res.status(HTTPSTATUS.OK).json({ ok: true });
  }),
);

// ---------------------------
// Error handler
// ---------------------------
app.use(errorHandler);

// ---------------------------
// Server startup
// ---------------------------

app.listen(config.PORT, async () => {
  logger.info("Server listening", {
    context: "Application",
    environment: config.NODE_ENV,
    port: config.PORT,
  });
});