# Data Model: Member Registration Flow

**Feature**: 001-member-registration  
**Date**: 2025-10-17  
**Database**: Microsoft SQL Server 2019+

## Overview

This document defines the data entities, relationships, validation rules, and state transitions for the member registration feature. The model supports user registration with Taiwan national ID, email verification with time-limited codes, and tracking of account verification status.

## Entity Definitions

### 1. User Entity

Represents a registered user account in the system.

#### Fields

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | INT | PRIMARY KEY, IDENTITY(1,1) | Auto-incrementing unique identifier |
| `national_id` | NVARCHAR(10) | NOT NULL, UNIQUE | Taiwan national ID (1 letter + 9 digits) |
| `name` | NVARCHAR(100) | NOT NULL | User's full name (supports Unicode) |
| `email` | NVARCHAR(255) | NOT NULL | Email address for communications |
| `password_hash` | NVARCHAR(255) | NOT NULL | bcrypt hashed password |
| `is_verified` | BIT | NOT NULL, DEFAULT 0 | Email verification status (0=unverified, 1=verified) |
| `created_at` | DATETIME2 | NOT NULL, DEFAULT GETDATE() | Timestamp of account creation |
| `updated_at` | DATETIME2 | NOT NULL, DEFAULT GETDATE() | Timestamp of last update |

#### Indexes

```sql
INDEX idx_national_id ON users(national_id);  -- For duplicate check during registration
INDEX idx_email ON users(email);               -- For login lookups
```

#### Validation Rules

**Application Level**:
- `national_id`: Must match Taiwan national ID format (regex: `^[A-Z][12][0-9]{8}$`) and pass checksum validation
- `name`: Length between 1-100 characters, not empty after trimming
- `email`: Must be valid email format (RFC 5322), max 255 characters
- `password`: Plain password (before hashing) must be 8-20 characters, contain at least one uppercase letter, one lowercase letter, and one digit

**Database Level**:
- `national_id`: UNIQUE constraint prevents duplicate registrations
- All required fields: NOT NULL constraints

#### State Transitions

```
Registration Flow:
[New] → CREATE user with is_verified=0 → [Unverified]
[Unverified] → Successful verification → UPDATE is_verified=1 → [Verified]
```

States:
- **Unverified** (`is_verified=0`): User registered but email not verified. Can log in but functionality is restricted.
- **Verified** (`is_verified=1`): Email verified. Full functionality enabled.

### 2. VerificationCode Entity

Represents a time-limited verification code sent to user's email.

#### Fields

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | INT | PRIMARY KEY, IDENTITY(1,1) | Auto-incrementing unique identifier |
| `user_id` | INT | NOT NULL, FOREIGN KEY → users(id) | Reference to the user |
| `code` | NVARCHAR(6) | NOT NULL | 6-digit verification code |
| `created_at` | DATETIME2 | NOT NULL, DEFAULT GETDATE() | Timestamp when code was generated |
| `expires_at` | DATETIME2 | NOT NULL | Expiration timestamp (created_at + 5 minutes) |

#### Foreign Keys

```sql
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
```

**Rationale**: When a user is deleted, all associated verification codes should be automatically removed.

#### Indexes

```sql
INDEX idx_user_code ON verification_codes(user_id, code);  -- For verification lookup
INDEX idx_expires_at ON verification_codes(expires_at);     -- For cleanup of expired codes
```

#### Validation Rules

**Application Level**:
- `code`: Must be exactly 6 digits (regex: `^\d{6}$`)
- `expires_at`: Must be exactly 5 minutes after `created_at`

**Business Rules**:
- One user can have multiple verification codes (if they request resend, though not in MVP scope)
- Code must be verified within 5 minutes of creation
- After successful verification or expiration, code should be deleted

#### Lifecycle

```
Generation:
[New] → INSERT with expires_at = created_at + 5 minutes → [Active]

Usage:
[Active] → User submits correct code before expires_at → Verify and DELETE → [Used/Deleted]
[Active] → expires_at exceeded → DELETE via cleanup job → [Expired/Deleted]
[Active] → User submits incorrect code → Remain [Active] until expiry or correct input
```

## Entity Relationships

```
users (1) ──< verification_codes (N)
```

- One user can have multiple verification codes (historical or multiple requests)
- Each verification code belongs to exactly one user
- Cascade delete: Removing a user removes all their verification codes

## Database Schema SQL

### Table Creation

```sql
-- Users table
CREATE TABLE users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    national_id NVARCHAR(10) NOT NULL UNIQUE,
    name NVARCHAR(100) NOT NULL,
    email NVARCHAR(255) NOT NULL,
    password_hash NVARCHAR(255) NOT NULL,
    is_verified BIT NOT NULL DEFAULT 0,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
);

-- Indexes for users
CREATE INDEX idx_national_id ON users(national_id);
CREATE INDEX idx_email ON users(email);

-- Verification codes table
CREATE TABLE verification_codes (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    code NVARCHAR(6) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    expires_at DATETIME2 NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes for verification_codes
CREATE INDEX idx_user_code ON verification_codes(user_id, code);
CREATE INDEX idx_expires_at ON verification_codes(expires_at);
```

### Triggers (Optional but Recommended)

```sql
-- Trigger to update updated_at timestamp on user modification
CREATE TRIGGER trg_users_updated_at
ON users
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE users
    SET updated_at = GETDATE()
    WHERE id IN (SELECT DISTINCT id FROM inserted);
END;
```

## TypeScript Type Definitions

```typescript
// src/models/User.ts
export interface User {
  id: number;
  nationalId: string;
  name: string;
  email: string;
  passwordHash: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserRegistrationInput {
  nationalId: string;
  name: string;
  email: string;
  password: string; // Plain password (will be hashed)
}

export interface UserLoginInput {
  nationalId: string;
  password: string;
}

export interface UserDTO {
  id: number;
  nationalId: string;
  name: string;
  email: string;
  isVerified: boolean;
  createdAt: Date;
}

// src/models/VerificationCode.ts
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
```

## Data Access Patterns

### User Repository Operations

```typescript
// Create new user
async createUser(input: UserRegistrationInput): Promise<User>

// Find user by national ID
async findByNationalId(nationalId: string): Promise<User | null>

// Find user by email
async findByEmail(email: string): Promise<User | null>

// Find user by ID
async findById(id: number): Promise<User | null>

// Update user verification status
async updateVerificationStatus(userId: number, isVerified: boolean): Promise<void>
```

### Verification Code Repository Operations

```typescript
// Create verification code
async createVerificationCode(userId: number, code: string): Promise<VerificationCode>

// Find valid code for user
async findValidCode(userId: number, code: string): Promise<VerificationCode | null>
// Returns code only if it exists and hasn't expired (expiresAt > NOW)

// Delete verification code
async deleteCode(id: number): Promise<void>

// Delete all codes for user
async deleteAllCodesForUser(userId: number): Promise<void>

// Cleanup expired codes (scheduled job)
async deleteExpiredCodes(): Promise<number> // Returns count of deleted codes
```

## Data Integrity Rules

### Constraint Enforcement

1. **Unique National ID**: Database UNIQUE constraint on `users.national_id` ensures no duplicate registrations
2. **Referential Integrity**: Foreign key with CASCADE delete ensures orphaned verification codes cannot exist
3. **Non-null Values**: All required fields have NOT NULL constraints at database level
4. **Default Values**: `is_verified` defaults to 0, timestamps default to current time

### Application-Level Validation

1. **National ID Format**: Before INSERT, validate Taiwan national ID format and checksum
2. **Email Format**: Validate email against RFC 5322 standard
3. **Password Complexity**: Enforce 8-20 characters, mixed case, and digits before hashing
4. **Code Expiration**: Check `expires_at` before accepting verification code
5. **Duplicate Prevention**: Check for existing national_id before attempting INSERT

## Migration Strategy

### Initial Migration (001_create_users_table.sql)

```sql
-- Migration 001: Create users table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'users')
BEGIN
    CREATE TABLE users (
        id INT IDENTITY(1,1) PRIMARY KEY,
        national_id NVARCHAR(10) NOT NULL UNIQUE,
        name NVARCHAR(100) NOT NULL,
        email NVARCHAR(255) NOT NULL,
        password_hash NVARCHAR(255) NOT NULL,
        is_verified BIT NOT NULL DEFAULT 0,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
    );
    
    CREATE INDEX idx_national_id ON users(national_id);
    CREATE INDEX idx_email ON users(email);
    
    PRINT 'Migration 001: users table created successfully';
END
ELSE
    PRINT 'Migration 001: users table already exists, skipping';
```

### Secondary Migration (002_create_verification_codes_table.sql)

```sql
-- Migration 002: Create verification_codes table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'verification_codes')
BEGIN
    CREATE TABLE verification_codes (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT NOT NULL,
        code NVARCHAR(6) NOT NULL,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        expires_at DATETIME2 NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    
    CREATE INDEX idx_user_code ON verification_codes(user_id, code);
    CREATE INDEX idx_expires_at ON verification_codes(expires_at);
    
    PRINT 'Migration 002: verification_codes table created successfully';
END
ELSE
    PRINT 'Migration 002: verification_codes table already exists, skipping';
```

## Performance Considerations

### Query Performance

1. **National ID Duplicate Check**: O(log n) with index on `national_id`
   ```sql
   SELECT COUNT(*) FROM users WHERE national_id = @nationalId;
   -- Expected: < 10ms with index
   ```

2. **Login Query**: O(log n) with index on `national_id`
   ```sql
   SELECT * FROM users WHERE national_id = @nationalId;
   -- Expected: < 10ms with index
   ```

3. **Verification Code Lookup**: O(log n) with composite index
   ```sql
   SELECT * FROM verification_codes 
   WHERE user_id = @userId AND code = @code AND expires_at > GETDATE();
   -- Expected: < 10ms with composite index
   ```

### Storage Estimation

**Per User**:
- Users table: ~350 bytes per row
- Verification codes: ~50 bytes per row (temporary, deleted after use)

**For 10,000 users**:
- Users: 10,000 × 350 bytes ≈ 3.5 MB
- Active verification codes (assuming 1% active): 100 × 50 bytes ≈ 5 KB
- Total: ~3.5 MB (negligible)

### Scalability

- Indexed lookups scale logarithmically
- Verification code cleanup job should run every 5-10 minutes to prevent table bloat
- Connection pooling (max 10) supports 1000+ concurrent requests with fast queries

## Cleanup & Maintenance

### Scheduled Jobs

**Expired Code Cleanup** (run every 10 minutes):
```sql
DELETE FROM verification_codes WHERE expires_at < GETDATE();
```

**Metrics to Monitor**:
- Average verification_codes table size
- Query response times for user lookups
- Index fragmentation (rebuild if > 30%)

## Security Considerations

1. **Password Storage**: Never store plain passwords. Always use bcrypt with 12+ rounds.
2. **Code Generation**: Use cryptographically secure random number generator (crypto.randomInt).
3. **SQL Injection**: Always use parameterized queries (mssql package handles this).
4. **Sensitive Data**: Never log `password_hash` or verification `code` values.
5. **User Enumeration**: Don't reveal whether national_id exists in error messages (use generic "Invalid credentials").

## Testing Considerations

### Test Data Seeds

```sql
-- Test user (verified)
INSERT INTO users (national_id, name, email, password_hash, is_verified, created_at, updated_at)
VALUES ('A123456789', '測試使用者', 'test@example.com', '$2b$12$...', 1, GETDATE(), GETDATE());

-- Test user (unverified)
INSERT INTO users (national_id, name, email, password_hash, is_verified, created_at, updated_at)
VALUES ('B234567890', '未驗證使用者', 'unverified@example.com', '$2b$12$...', 0, GETDATE(), GETDATE());
```

### Test Scenarios

1. **Duplicate National ID**: Attempt to insert user with existing national_id
2. **Expired Code**: Create code with expires_at in the past, verify rejection
3. **Cascade Delete**: Delete user, verify verification_codes are also deleted
4. **Concurrent Registration**: Simulate simultaneous registrations with same national_id
5. **Index Usage**: Verify queries use indexes with EXPLAIN PLAN

## References

- [SQL Server Data Types](https://learn.microsoft.com/en-us/sql/t-sql/data-types/data-types-transact-sql)
- [SQL Server Indexing Best Practices](https://learn.microsoft.com/en-us/sql/relational-databases/indexes/indexes)
- [bcrypt for Node.js](https://github.com/kelektiv/node.bcrypt.js)
