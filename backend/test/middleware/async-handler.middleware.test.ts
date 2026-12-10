import type { NextFunction, Request, Response } from "express";
import { asyncHandler } from "../../src/middleware/async-handler.middleware.js";

const req = {} as Request;
const res = {} as Response;

describe("asyncHandler", () => {
  it("runs the controller and does not call next on success", async () => {
    const controller = vi.fn().mockResolvedValue("ok");
    const next = vi.fn() as NextFunction;

    await asyncHandler(controller)(req, res, next);

    expect(controller).toHaveBeenCalledWith(req, res, next);
    expect(next).not.toHaveBeenCalled();
  });

  it("forwards a rejected promise to next", async () => {
    const error = new Error("boom");
    const next = vi.fn() as NextFunction;

    await asyncHandler(vi.fn().mockRejectedValue(error))(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });
});
