import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../lib/app-error.js";

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: err.issues,
      requestId: req.requestId,
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors !== undefined ? { errors: err.errors } : {}),
      requestId: req.requestId,
    });
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    typeof (err as { code?: unknown }).code === "string"
  ) {
    const prismaCode = (err as { code: string }).code;

    if (prismaCode === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A record with this value already exists",
        requestId: req.requestId,
      });
    }

    if (prismaCode === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Requested resource was not found",
        requestId: req.requestId,
      });
    }
  }

  console.error("Unhandled API error:", {
    requestId: req.requestId,
    path: req.originalUrl,
    error: err,
  });

  return res.status(500).json({
    success: false,
    message: "Something went wrong",
    requestId: req.requestId,
  });
};
