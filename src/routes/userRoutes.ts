import { Router, Response, NextFunction } from 'express';
import { authenticate, requireVerified, AuthRequest } from '../middleware/auth';
import * as userRepo from '../repositories/userRepository';
import { toUserDTO } from '../models/User';
import { NotFoundError } from '../utils/errors';

const router = Router();

// GET /api/users/me
router.get(
  '/me',
  authenticate,
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const user = await userRepo.findById(userId);

      if (!user) {
        throw new NotFoundError('User not found');
      }

      res.status(200).json(toUserDTO(user));
    } catch (error) {
      next(error);
    }
  }
);

// Example protected endpoint (requires verification)
router.get(
  '/protected',
  authenticate,
  requireVerified,
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(200).json({
        message: 'Access granted to verified users only',
        userId: req.user!.userId,
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
