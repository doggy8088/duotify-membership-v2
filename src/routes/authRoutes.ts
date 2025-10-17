import { Router, Request, Response, NextFunction } from 'express';
import { body } from 'express-validator';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { validate } from '../middleware/validation';
import { registerUser } from '../services/registrationService';
import { toUserDTO } from '../models/User';
import * as userRepo from '../repositories/userRepository';
import { appConfig } from '../config/app';
import { UnauthorizedError } from '../utils/errors';
import logger from '../config/logger';

const router = Router();

// Registration validation rules
const registrationValidation = [
  body('nationalId')
    .isString()
    .trim()
    .matches(/^[A-Z][12][0-9]{8}$/)
    .withMessage('Invalid national ID format'),
  body('name')
    .isString()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Name must be 1-100 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email format'),
  body('password')
    .isString()
    .isLength({ min: 8, max: 20 })
    .withMessage('Password must be 8-20 characters'),
];

// Login validation rules
const loginValidation = [
  body('nationalId')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('National ID is required'),
  body('password')
    .isString()
    .notEmpty()
    .withMessage('Password is required'),
];

// POST /api/auth/register
router.post(
  '/register',
  validate(registrationValidation),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await registerUser(req.body);

      res.status(201).json({
        message: 'Registration successful. Please check your email for verification code.',
        userId: user.id,
      });

      logger.info('Registration request completed', { userId: user.id });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/auth/login
router.post(
  '/login',
  validate(loginValidation),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { nationalId, password } = req.body;

      // Find user
      const user = await userRepo.findByNationalId(nationalId);
      if (!user) {
        throw new UnauthorizedError('Invalid credentials');
      }

      // Verify password
      const passwordMatch = await bcrypt.compare(password, user.passwordHash);
      if (!passwordMatch) {
        throw new UnauthorizedError('Invalid credentials');
      }

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: user.id,
          isVerified: user.isVerified,
        },
        appConfig.jwtSecret,
        { expiresIn: appConfig.jwtExpiry }
      );

      res.status(200).json({
        token,
        user: toUserDTO(user),
      });

      logger.info('User logged in', { userId: user.id, isVerified: user.isVerified });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
