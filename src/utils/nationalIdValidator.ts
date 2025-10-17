/**
 * Validates Taiwan National ID format and checksum
 * Format: 1 letter (A-Z) + 1 digit (1 or 2) + 8 digits
 */

const LETTER_VALUES: Record<string, number> = {
  A: 10, B: 11, C: 12, D: 13, E: 14, F: 15, G: 16, H: 17, I: 34, J: 18,
  K: 19, L: 20, M: 21, N: 22, O: 35, P: 23, Q: 24, R: 25, S: 26, T: 27,
  U: 28, V: 29, W: 32, X: 30, Y: 31, Z: 33,
};

export const validateNationalId = (nationalId: string): boolean => {
  // Check format: 1 letter + 9 digits
  const format = /^[A-Z][12][0-9]{8}$/;
  if (!format.test(nationalId)) {
    return false;
  }

  // Get letter value
  const letter = nationalId[0];
  const letterValue = LETTER_VALUES[letter];
  if (!letterValue) {
    return false;
  }

  // Calculate checksum
  const digits = nationalId.substring(1).split('').map(Number);
  
  // Convert letter value to two digits
  const letterDigit1 = Math.floor(letterValue / 10);
  const letterDigit2 = letterValue % 10;

  // Weights: [1, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1]
  const weights = [1, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1];
  
  // Calculate sum
  let sum = letterDigit1 * weights[0] + letterDigit2 * weights[1];
  for (let i = 0; i < digits.length; i++) {
    sum += digits[i] * weights[i + 2];
  }

  // Valid if sum is divisible by 10
  return sum % 10 === 0;
};
