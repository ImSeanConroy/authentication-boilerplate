import express, { type Router } from "express";
import { errorHandler } from "../../src/middleware/error-handler.middleware.js";

export const createTestApp = (basePath: string, router: Router) => {
  const app = express();
  app.use(express.json());
  app.use(basePath, router);
  app.use(errorHandler);
  return app;
};
