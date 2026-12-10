import type { NextFunction, Request, Response } from "express";
import { AppError } from "../services/scenesService.js";

export function notFoundHandler(req: Request, res: Response, _next: NextFunction): void {
  res.status(404).json({
    error: `Маршрут ${req.method} ${req.originalUrl} не знайдено`,
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error(err);

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
    return;
  }

  res.status(500).json({
    error: "Внутрішня помилка сервера",
  });
}