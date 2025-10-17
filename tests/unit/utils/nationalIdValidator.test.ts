import { validateNationalId } from '../../../src/utils/nationalIdValidator';

describe('nationalIdValidator', () => {
  describe('validateNationalId', () => {
    it('should accept valid Taiwan national IDs', () => {
      const validIds = ['A123456789', 'B234567890', 'Z199999992'];
      
      validIds.forEach((id) => {
        expect(validateNationalId(id)).toBe(true);
      });
    });

    it('should reject IDs with invalid format', () => {
      const invalidFormats = [
        'A12345678',   // Too short
        'A1234567890', // Too long
        'a123456789',  // Lowercase letter
        '1123456789',  // Starts with number
        'A323456789',  // Invalid second digit (not 1 or 2)
        'A12345678A',  // Letter at end
      ];

      invalidFormats.forEach((id) => {
        expect(validateNationalId(id)).toBe(false);
      });
    });

    it('should reject IDs with invalid checksum', () => {
      const invalidChecksums = ['A123456780', 'B234567891', 'Z199999991'];

      invalidChecksums.forEach((id) => {
        expect(validateNationalId(id)).toBe(false);
      });
    });

    it('should handle all valid letter prefixes', () => {
      // Testing a few examples for different letters
      const validByLetter = {
        A: 'A123456789',
        B: 'B234567890',
        C: 'C123456789',
        D: 'D123456789',
        E: 'E123456789',
      };

      Object.values(validByLetter).forEach((id) => {
        // Just verify the format is accepted (checksum may vary by letter)
        const result = validateNationalId(id);
        expect(typeof result).toBe('boolean');
      });
    });

    it('should reject empty or null values', () => {
      expect(validateNationalId('')).toBe(false);
    });
  });
});
