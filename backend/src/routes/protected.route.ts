import { Router } from "express";
import { HTTPSTATUS } from "../common/config/http.config.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../middleware/async-handler.middleware.js";

const protectedRoutes = Router();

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
