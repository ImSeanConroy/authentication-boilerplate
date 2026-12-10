import { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth/auth.js";
import { ForbiddenException, UnauthorizedException } from "../utils/app-error.js";
import { config } from "../common/config/app.config.js";

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
      asResponse: false,
    });

    if (!session) {
      throw new UnauthorizedException("Authentication required");
    }

    res.locals.session = session;
    next();
  } catch (error) {
    next(error);
  }
};

export const requireAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const session =
      res.locals.session ??
      (await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
        asResponse: false,
      }));

    if (!session) {
      throw new UnauthorizedException("Authentication required");
    }

    const isAdmin =
      config.ADMIN_USER_IDS.includes(session.user.id) ||
      (session.user.role ?? "")
        .split(",")
        .map((r: string) => r.trim())
        .includes("admin");

    if (!isAdmin) {
      throw new ForbiddenException("Admin access required");
    }

    res.locals.session = session;
    next();
  } catch (error) {
    next(error);
  }
};
