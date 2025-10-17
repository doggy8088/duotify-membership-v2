export interface VerificationCode {
  id: number;
  userId: number;
  code: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface VerificationCodeInput {
  userId: number;
  code: string;
}
