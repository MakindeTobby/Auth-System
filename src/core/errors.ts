import { Request, Response, NextFunction } from "express";

export class AppError extends Error {
  statusCode: number;
  code?: string;
  details?: any;

  constructor(
    message: string,
    statusCode = 500,
    // code?: string,
    details?: any
  ) {
    super(message);
    this.statusCode = statusCode;
    // this.code = code;
    this.details = details;
  }
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const status = (err as any).statusCode || 500;

  res.status(status).json({
    error: {
      message: err.message,
      // code: (err as any).code || "INTERNAL_ERROR",
      status,
      details: (err as any).details || null,
    },
  });
};