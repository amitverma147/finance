import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";
import { ErrorCodes } from "../errors/errorCodes.js";
import { logger } from "../../config/logger.js";
import { ResponseUtil } from "../utils/response.util.js";
import { isDevelopment } from "../../config/env.js";
import { ZodError } from "zod";

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (err instanceof ZodError) {
    logger.warn({
      message: err.message,
      requestId: req.requestId,
      path: req.path,
      method: req.method,
      details: isDevelopment ? err.issues : undefined,
    });

    ResponseUtil.error(
      res,
      "Validation failed",
      ErrorCodes.VALIDATION_ERROR,
      400,
      isDevelopment ? err.issues : undefined,
    );
    return;
  }

  if (err instanceof AppError) {
    const logMethod =
      err.statusCode >= 500
        ? logger.error.bind(logger)
        : logger.warn.bind(logger);

    logMethod({
      message: err.message,
      code: err.code,
      statusCode: err.statusCode,
      requestId: req.requestId,
      path: req.path,
      method: req.method,
      details: isDevelopment ? err.details : undefined,
      stack: err.statusCode >= 500 ? err.stack : undefined,
    });

    ResponseUtil.error(
      res,
      err.message,
      err.code,
      err.statusCode,
      isDevelopment ? err.details : undefined,
    );
    return;
  }

  logger.error({
    message: err.message,
    stack: err.stack,
    requestId: req.requestId,
    path: req.path,
    method: req.method,
  });

  ResponseUtil.error(
    res,
    isDevelopment ? err.message : "Internal server error",
    ErrorCodes.INTERNAL_SERVER_ERROR,
    500,
    isDevelopment ? err.stack : undefined,
  );
}

export function notFoundHandler(req: Request, res: Response): void {
  ResponseUtil.error(
    res,
    `Route ${req.method} ${req.path} not found`,
    ErrorCodes.NOT_FOUND,
    404,
  );
}
