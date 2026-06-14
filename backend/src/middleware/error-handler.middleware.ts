import { ErrorRequestHandler, NextFunction, Request, Response } from "express";
import { HTTPSTATUS } from "../common/config/http.config.js";
import { ErrorCodeEnum } from "../common/enums/error-code.enum.js";
import { AppError } from "../utils/app-error.js";
import { ZodError } from "zod";
import { logger } from "../common/config/logger.config.js";

export const errorHandler: ErrorRequestHandler = (
  error,
  req: Request,
  res: Response,
  _next: NextFunction,
): Response => {
  const context = { path: req.path, method: req.method };

  if (error instanceof SyntaxError && "body" in error) {
    return res.status(HTTPSTATUS.BAD_REQUEST).json({
      message: "Invalid JSON format. Please check your request body.",
      errorCode: ErrorCodeEnum.VALIDATION_ERROR,
      ...context,
    });
  }

  if (error instanceof ZodError) {
    return res.status(HTTPSTATUS.BAD_REQUEST).json({
      message: "Validation failed",
      errors: error.issues,
      errorCode: ErrorCodeEnum.VALIDATION_ERROR,
      ...context,
    });
  }

  if (error instanceof AppError) {
    logger.warn(`${error.message}`, { context: "Error", ...context, code: error.errorCode });
    return res.status(error.statusCode).json({
      message: error.message,
      errorCode: error.errorCode,
      ...context,
    });
  }

  logger.error(`Unhandled error: ${error?.message ?? error}`, {
    context: "Error",
    ...context,
    stack: error?.stack,
  });

  return res.status(HTTPSTATUS.INTERNAL_SERVER_ERROR).json({
    message: "Internal Server Error",
    errorCode: ErrorCodeEnum.INTERNAL_SERVER_ERROR,
    ...context,
  });
};
