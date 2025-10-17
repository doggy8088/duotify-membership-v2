import bcrypt from 'bcrypt';
import * as userRepo from '../repositories/userRepository';
import { UserRegistrationInput, User } from '../models/User';
import { validateNationalId } from '../utils/nationalIdValidator';
import { validatePassword } from '../utils/passwordValidator';
import { ValidationError, DuplicateError } from '../utils/errors';
import { createVerificationCode } from './verificationService';
import { sendVerificationCode } from './emailService';
import logger from '../config/logger';

const BCRYPT_ROUNDS = 12;

export const registerUser = async (input: UserRegistrationInput): Promise<User> => {
  // Validate national ID format
  if (!validateNationalId(input.nationalId)) {
    throw new ValidationError('Invalid national ID format', { code: 'INVALID_NATIONAL_ID' });
  }

  // Validate password
  const passwordValidation = validatePassword(input.password);
  if (!passwordValidation.valid) {
    throw new ValidationError(passwordValidation.errors.join(', '), {
      code: 'INVALID_PASSWORD',
      errors: passwordValidation.errors,
    });
  }

  // Check if national ID already exists
  const existingUser = await userRepo.findByNationalId(input.nationalId);
  if (existingUser) {
    logger.warn('Attempt to register with duplicate national ID', {
      nationalId: input.nationalId,
    });
    throw new DuplicateError(
      'This national ID is already registered',
      'DUPLICATE_NATIONAL_ID'
    );
  }

  // Hash password
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  // Create user
  const user = await userRepo.createUser(input, passwordHash);
  logger.info('User registered successfully', { userId: user.id, email: user.email });

  // Generate and send verification code
  try {
    const verificationCode = await createVerificationCode(user.id);
    await sendVerificationCode(user.email, user.name, verificationCode);
  } catch (error) {
    logger.error('Failed to send verification code', { userId: user.id, error });
    // User is created but email failed - this is acceptable per requirements
    // User can still login and verify later
  }

  return user;
};
