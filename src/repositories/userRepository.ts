import { getPool, sql } from '../config/database';
import { User, UserRegistrationInput } from '../models/User';

export const createUser = async (input: UserRegistrationInput, passwordHash: string): Promise<User> => {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('nationalId', sql.NVarChar(10), input.nationalId)
    .input('name', sql.NVarChar(100), input.name)
    .input('email', sql.NVarChar(255), input.email)
    .input('passwordHash', sql.NVarChar(255), passwordHash)
    .query(`
      INSERT INTO users (national_id, name, email, password_hash, is_verified, created_at, updated_at)
      OUTPUT INSERTED.*
      VALUES (@nationalId, @name, @email, @passwordHash, 0, GETDATE(), GETDATE())
    `);

  const row = result.recordset[0];
  return mapRowToUser(row);
};

export const findByNationalId = async (nationalId: string): Promise<User | null> => {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('nationalId', sql.NVarChar(10), nationalId)
    .query('SELECT * FROM users WHERE national_id = @nationalId');

  if (result.recordset.length === 0) {
    return null;
  }

  return mapRowToUser(result.recordset[0]);
};

export const findById = async (id: number): Promise<User | null> => {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM users WHERE id = @id');

  if (result.recordset.length === 0) {
    return null;
  }

  return mapRowToUser(result.recordset[0]);
};

export const updateVerificationStatus = async (userId: number, isVerified: boolean): Promise<void> => {
  const pool = await getPool();
  await pool
    .request()
    .input('userId', sql.Int, userId)
    .input('isVerified', sql.Bit, isVerified)
    .query('UPDATE users SET is_verified = @isVerified, updated_at = GETDATE() WHERE id = @userId');
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapRowToUser = (row: any): User => {
  return {
    id: row.id,
    nationalId: row.national_id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    isVerified: row.is_verified,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};
