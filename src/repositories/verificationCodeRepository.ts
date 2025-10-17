import { getPool, sql } from '../config/database';
import { VerificationCode } from '../models/VerificationCode';

export const createVerificationCode = async (
  userId: number,
  code: string,
  expiresAt: Date
): Promise<VerificationCode> => {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('userId', sql.Int, userId)
    .input('code', sql.NVarChar(6), code)
    .input('expiresAt', sql.DateTime2, expiresAt)
    .query(`
      INSERT INTO verification_codes (user_id, code, created_at, expires_at)
      OUTPUT INSERTED.*
      VALUES (@userId, @code, GETDATE(), @expiresAt)
    `);

  const row = result.recordset[0];
  return mapRowToVerificationCode(row);
};

export const findValidCode = async (
  userId: number,
  code: string
): Promise<VerificationCode | null> => {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('userId', sql.Int, userId)
    .input('code', sql.NVarChar(6), code)
    .query(`
      SELECT * FROM verification_codes 
      WHERE user_id = @userId AND code = @code AND expires_at > GETDATE()
    `);

  if (result.recordset.length === 0) {
    return null;
  }

  return mapRowToVerificationCode(result.recordset[0]);
};

export const deleteCode = async (id: number): Promise<void> => {
  const pool = await getPool();
  await pool
    .request()
    .input('id', sql.Int, id)
    .query('DELETE FROM verification_codes WHERE id = @id');
};

export const deleteAllCodesForUser = async (userId: number): Promise<void> => {
  const pool = await getPool();
  await pool
    .request()
    .input('userId', sql.Int, userId)
    .query('DELETE FROM verification_codes WHERE user_id = @userId');
};

export const deleteExpiredCodes = async (): Promise<number> => {
  const pool = await getPool();
  const result = await pool
    .request()
    .query('DELETE FROM verification_codes WHERE expires_at < GETDATE()');

  return result.rowsAffected[0];
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapRowToVerificationCode = (row: any): VerificationCode => {
  return {
    id: row.id,
    userId: row.user_id,
    code: row.code,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  };
};
