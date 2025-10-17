import crypto from 'crypto';
import { appConfig } from '../config/app';
import * as verificationCodeRepo from '../repositories/verificationCodeRepository';
import * as userRepo from '../repositories/userRepository';
import { ValidationError } from '../utils/errors';
import logger from '../config/logger';

export const generateVerificationCode = (): string => {
  // Generate 6-digit code using cryptographically secure random
  const code = crypto.randomInt(100000, 999999).toString();
  return code;
};

export const createVerificationCode = async (userId: number): Promise<string> => {
  const code = generateVerificationCode();
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + appConfig.verificationCodeExpiryMinutes);

  await verificationCodeRepo.createVerificationCode(userId, code, expiresAt);
  logger.info('Verification code created', { userId, expiresAt });

  return code;
};

export const verifyCode = async (userId: number, code: string): Promise<boolean> => {
  // Check if code is valid format
  if (!/^\d{6}$/.test(code)) {
    throw new ValidationError('Invalid verification code format', { code: 'INVALID_CODE' });
  }

  // Find valid code
  const verificationCode = await verificationCodeRepo.findValidCode(userId, code);

  if (!verificationCode) {
    logger.warn('Invalid or expired verification code attempted', { userId, code });
    throw new ValidationError('Invalid or expired verification code', { code: 'INVALID_CODE' });
  }

  // Check if already verified
  const user = await userRepo.findById(userId);
  if (!user) {
    throw new ValidationError('User not found', { code: 'NOT_FOUND' });
  }

  if (user.isVerified) {
    throw new ValidationError('Email already verified', { code: 'ALREADY_VERIFIED' });
  }

  // Update user verification status
  await userRepo.updateVerificationStatus(userId, true);

  // Delete the verification code after use
  await verificationCodeRepo.deleteCode(verificationCode.id);

  logger.info('Email verified successfully', { userId });
  return true;
};

export const cleanupExpiredCodes = async (): Promise<number> => {
  const deletedCount = await verificationCodeRepo.deleteExpiredCodes();
  logger.info('Expired verification codes cleaned up', { deletedCount });
  return deletedCount;
};
