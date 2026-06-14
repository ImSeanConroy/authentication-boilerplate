import dotenv from "dotenv";
dotenv.config();

import express, { NextFunction, Request, Response } from "express";
import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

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

logger.info(`Starting in ${config.NODE_ENV} mode on port ${config.PORT}`, { context: "App" });

// ---------------------------
// Middleware
// ---------------------------

app.use(helmet());

app.use(
  cors({
    origin: trustedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
);

// HTTP request logger
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on("finish", () => {
    const ms = Date.now() - start;
    const level = res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info";
    logger.log(level, `${req.method} ${req.path} ${res.statusCode} — ${ms}ms`, {
      context: "HTTP",
      ip: req.ip,
    });
  });
  next();
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
});

app.all(`${BASE_PATH}/auth/*splat`, toNodeHandler(auth));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---------------------------
// Routes
// ---------------------------

app.use(`${BASE_PATH}/tasks`, apiLimiter, taskRoutes);
app.use(`${BASE_PATH}/protected`, apiLimiter, protectedRoutes);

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
  logger.info(`Server ready — http://localhost:${config.PORT}${BASE_PATH}`, { context: "App" });
});