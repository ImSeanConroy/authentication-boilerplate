import type { NextFunction, Request, Response } from "express";
import { vi } from "vitest";
import { UnauthorizedException } from "../../src/utils/app-error.js";
import { buildSession } from "./fixtures.js";

export const requireAuth = vi.fn(
  (_req: Request, res: Response, next: NextFunction) => {
    res.locals.session = buildSession();
    next();
  },
);

beforeEach(() => {
  requireAuth.mockImplementation((_req, res, next) => {
    res.locals.session = buildSession();
    next();
  });
});

export const rejectNextRequest = () =>
  requireAuth.mockImplementationOnce((_req, _res, next) =>
    next(new UnauthorizedException("Authentication required")),
  );
