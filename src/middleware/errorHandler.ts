import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/errors";
import { isProduction } from "../config/env";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        message: err.message,
        ...(isProduction ? {} : { name: err.name }),
      },
    });
    return;
  }

  const message = err instanceof Error ? err.message : "Internal server error";
  console.error("[error]", err);

  res.status(500).json({
    error: {
      message: isProduction ? "Internal server error" : message,
      ...(isProduction ? {} : { stack: err instanceof Error ? err.stack : String(err) }),
    },
  });
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: { message: "Route not found" } });
}
