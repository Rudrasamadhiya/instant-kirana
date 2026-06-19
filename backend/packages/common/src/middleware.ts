import { Request, Response, NextFunction } from 'express';
import { AppError } from './errors';
import { err } from './types';
import { logger } from './logger';

// ─── Error handler middleware ─────────────────────────────
export function errorHandler(
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json(err(error.message, error.code));
  }
  logger.error(error, 'Unhandled error');
  return res.status(500).json(err('Internal server error'));
}

// ─── Request logger middleware ────────────────────────────
export function requestLogger(req: Request, _res: Response, next: NextFunction) {
  logger.info({ method: req.method, url: req.url, ip: req.ip });
  next();
}

// ─── Async handler wrapper ────────────────────────────────
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: Request, res: Response, next: NextFunction) =>
    fn(req, res, next).catch(next);
}
