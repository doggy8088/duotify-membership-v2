import { validatePassword } from '../../../src/utils/passwordValidator';

describe('passwordValidator', () => {
  describe('validatePassword', () => {
    it('should accept valid passwords', () => {
      const validPasswords = [
        'SecurePass123',
        'Test1234Pass',
        'Abcdefgh1',
        'Zx12345678',
      ];

      validPasswords.forEach((password) => {
        const result = validatePassword(password);
        expect(result.valid).toBe(true);
        expect(result.errors).toHaveLength(0);
      });
    });

    it('should reject passwords that are too short', () => {
      const result = validatePassword('Pass1');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Password must be at least 8 characters long');
    });

    it('should reject passwords that are too long', () => {
      const result = validatePassword('ThisPasswordIsTooLong12345');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Password must not exceed 20 characters');
    });

    it('should reject passwords without uppercase letters', () => {
      const result = validatePassword('password123');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one uppercase letter');
    });

    it('should reject passwords without lowercase letters', () => {
      const result = validatePassword('PASSWORD123');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one lowercase letter');
    });

    it('should reject passwords without digits', () => {
      const result = validatePassword('PasswordOnly');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one digit');
    });

    it('should return multiple errors for invalid passwords', () => {
      const result = validatePassword('pass');
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
    });

    it('should handle edge case of exactly 8 characters', () => {
      const result = validatePassword('Pass1234');
      expect(result.valid).toBe(true);
    });

    it('should handle edge case of exactly 20 characters', () => {
      const result = validatePassword('Pass123456789012345');
      expect(result.valid).toBe(true);
    });
  });
});
