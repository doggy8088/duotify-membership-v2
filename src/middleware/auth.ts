import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { appConfig } from '../config/app';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';

export interface JwtPayload {
  userId: number;
  isVerified: boolean;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
  body: Record<string, unknown>;
  headers: Record<string, string | string[] | undefined>;
}

export const authenticate = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Invalid or missing token');
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, appConfig.jwtSecret) as JwtPayload;

    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new UnauthorizedError('Invalid or expired token'));
    } else {
      next(error);
    }
  }
};

export const requireVerified = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    return next(new UnauthorizedError());
  }

  if (!req.user.isVerified) {
    return next(
      new ForbiddenError('Email verification required to access this feature')
    );
  }

  next();
};
