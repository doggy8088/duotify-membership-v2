import { Router, Response, NextFunction } from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validation';
import { authenticate, AuthRequest } from '../middleware/auth';
import { verifyCode } from '../services/verificationService';

const router = Router();

// Verification validation rules
const verificationValidation = [
  body('code')
    .isString()
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('Invalid verification code format'),
];

// POST /api/verification/verify
router.post(
  '/verify',
  authenticate,
  validate(verificationValidation),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { code } = req.body as { code: string };
      const userId = req.user!.userId;

      await verifyCode(userId, code);

      res.status(200).json({
        message: 'Email verified successfully. Full functionality now enabled.',
        isVerified: true,
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
