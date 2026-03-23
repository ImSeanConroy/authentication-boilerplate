import { ErrorRequestHandler, NextFunction, Request, Response } from "express";
import { HTTPSTATUS } from "../common/config/http.config.js";
import { ErrorCodeEnum } from "../common/enums/error-code.enum.js";
import { AppError } from "../utils/app-error.js";

export const errorHandler: ErrorRequestHandler = (
  error,
  req: Request,
  res: Response,
  _next: NextFunction,
): Response => {
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(HTTPSTATUS.BAD_REQUEST).json({
      message: "Invalid JSON format. Please check your request body.",
      errorCode: ErrorCodeEnum.VALIDATION_ERROR,
      path: req.path,
      method: req.method,
    });
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      message: error.message,
      errorCode: error.errorCode,
      path: req.path,
      method: req.method,
    });
  }

  return res.status(HTTPSTATUS.INTERNAL_SERVER_ERROR).json({
    message: "Internal Server Error",
    error: error instanceof Error ? error.message : "Unknown error occurred",
    errorCode: ErrorCodeEnum.INTERNAL_SERVER_ERROR,
    path: req.path,
    method: req.method,
  });
};
