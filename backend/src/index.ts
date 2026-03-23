import dotenv from "dotenv";
dotenv.config();

import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";

import { config } from "./common/config/app.config.js";
import { HTTPSTATUS } from "./common/config/http.config.js";
import { auth } from "./lib/auth/auth.js";
import { asyncHandler } from "./middleware/async-handler.middleware.js";
import { errorHandler } from "./middleware/error-handler.middleware.js";
import protectedRoutes from "./routes/protected.route.js";

const app = express();
const BASE_PATH = config.BASE_PATH;
const trustedOrigins = config.TRUSTED_ORIGINS;

// ---------------------------
// Middleware
// ---------------------------

// Parse JSON and URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: trustedOrigins,
    credentials: true,
  }),
);

// ---------------------------
// Routes
// ---------------------------

const authHandler = toNodeHandler(auth);
app.use(`${BASE_PATH}/auth`, authHandler);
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

app.listen(config.PORT, () => {
  console.log(`Server listening on port ${config.PORT} in ${config.NODE_ENV} environment`);
});