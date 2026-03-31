import { Request, Response, NextFunction } from "express";

export class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const errorHandler = (err: Error, req: Request, res: Response, _next: NextFunction) => {
  const status = (err as any).statusCode || 500;
  res.status(status).json({ error: { message: err.message, status } });
};
