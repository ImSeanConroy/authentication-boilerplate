import dotenv from "dotenv";
dotenv.config();

import express, { Request, Response } from "express";

import { config } from "./common/config/app.config";

const app = express();
const BASE_PATH = config.BASE_PATH;

// ---------------------------
// Middleware
// ---------------------------

// Parse JSON and URL-encoded bodies
app.use(express.json());

// ---------------------------
// Routes
// ---------------------------

// Health check endpoint
app.get(`${BASE_PATH}/health`, (_req: Request, res: Response) => {
  res.json({ ok: true });
});

// ---------------------------
// Server startup
// ---------------------------

app.listen(config.PORT, () => {
  console.log(`Server listening on port ${config.PORT} in ${config.NODE_ENV} environment`);
});