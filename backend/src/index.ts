import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { config } from "./common/config/app.config.js";
import { errorHandler } from "./middleware/error-handler.middleware.js";

import { toNodeHandler } from "better-auth/node";
import helmet from "helmet";

import { auth } from "./lib/auth/auth.js";
import protectedRoutes from "./routes/protected.route.js";
import { taskRoutes, systemRoutes } from "./routes/index.js";
import { logger } from "./common/config/logger.config.js";
import { apiLimiter } from "./middleware/api-limiter.middleware.js";
import { morganMiddleware } from "./common/config/morgan.config.js";
import { registerSwagger } from "./common/config/swagger.config.js";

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

app.use(helmet());

// Enable CORS
app.use(
  cors({
    origin: trustedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
);

app.all(`${BASE_PATH}/auth/*splat`, toNodeHandler(auth));

// Parse JSON and URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP request logging
app.use(morganMiddleware);

// ---------------------------
// Swagger Documentation
// ---------------------------

registerSwagger(app);

// ---------------------------
// Routes
// ---------------------------

app.use(`${BASE_PATH}/status`, apiLimiter, systemRoutes);
app.use(`${BASE_PATH}/tasks`, apiLimiter, taskRoutes);
app.use(`${BASE_PATH}/protected`, apiLimiter, protectedRoutes);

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