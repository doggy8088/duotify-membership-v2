import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import logger from '../config/logger';

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    logger.error(`${err.code}: ${err.message}`, {
      path: req.path,
      method: req.method,
      details: err.details,
      stack: err.stack,
    });

    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      ...(err.details && { details: err.details }),
    });
  } else {
    logger.error(`Unexpected error: ${err.message}`, {
      path: req.path,
      method: req.method,
      stack: err.stack,
    });

    res.status(500).json({
      error: 'An unexpected error occurred',
      code: 'INTERNAL_ERROR',
    });
  }
};
