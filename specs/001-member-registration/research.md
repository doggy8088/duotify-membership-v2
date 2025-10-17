# Research Document: Member Registration Flow

**Feature**: 001-member-registration  
**Date**: 2025-10-17  
**Status**: Complete

## Overview

This document consolidates research findings for implementing the member registration feature using Node.js, Express, and SQL Server. All technical unknowns from the planning phase have been resolved with specific technology choices and implementation patterns.

## Research Tasks Completed

### 1. SQL Server Integration with Node.js

**Decision**: Use `mssql` (node-mssql) package version 9.x or higher

**Rationale**:
- Official Microsoft-supported driver for SQL Server in Node.js
- Native support for async/await patterns
- Built-in connection pooling for performance
- Comprehensive TypeScript type definitions
- Active maintenance and security updates
- Support for parameterized queries preventing SQL injection

**Alternatives Considered**:
- `tedious` (lower-level driver, more complex API)
- `sequelize` with MSSQL dialect (adds ORM overhead, unnecessary for this scope)
- Prisma (great TypeScript support but adds build complexity and migration overhead)

**Implementation Pattern**:
```typescript
import sql from 'mssql';

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  options: {
    encrypt: true, // for Azure
    trustServerCertificate: false
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

const pool = await sql.connect(config);
```

### 2. Password Hashing Strategy

**Decision**: Use `bcrypt` package with 12 salt rounds

**Rationale**:
- Industry-standard password hashing algorithm
- Adaptive: can increase cost factor as hardware improves
- Resistant to rainbow table and brute-force attacks
- Well-tested and audited implementation
- 12 rounds provides good balance between security and performance (~250-300ms hash time)

**Alternatives Considered**:
- Argon2 (more modern but less widespread Node.js support)
- PBKDF2 (built-in crypto, but bcrypt is specifically designed for passwords)
- scrypt (good but bcrypt has better ecosystem support)

**Implementation Pattern**:
```typescript
import bcrypt from 'bcrypt';

// Hashing
const saltRounds = 12;
const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);

// Verification
const isValid = await bcrypt.compare(plainPassword, hashedPassword);
```

### 3. Email Service Integration (SendGrid)

**Decision**: Use `@sendgrid/mail` SDK version 7.x

**Rationale**:
- Specified in feature spec clarifications
- Reliable transactional email service with high deliverability
- Simple REST API with official Node.js SDK
- Built-in template support for verification emails
- Webhook support for delivery tracking
- Free tier supports 100 emails/day (sufficient for development)

**Alternatives Considered**:
- AWS SES (more complex setup, good for high volume)
- Mailgun (similar features but SendGrid specified)
- NodeMailer with SMTP (less reliable, no delivery tracking)

**Implementation Pattern**:
```typescript
import sgMail from '@sendgrid/mail';

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const msg = {
  to: user.email,
  from: process.env.SENDGRID_VERIFIED_SENDER,
  subject: 'Email Verification Code',
  text: `Your verification code is: ${code}`,
  html: `<strong>Your verification code is: ${code}</strong>`
};

await sgMail.send(msg);
```

### 4. Taiwan National ID Validation Algorithm

**Decision**: Implement custom validation function with checksum verification

**Rationale**:
- Taiwan national ID format: 1 letter + 9 digits (e.g., A123456789)
- First letter represents issuing location
- Last digit is a checksum calculated from previous characters
- No reliable npm package exists for this specific validation
- Custom implementation ensures accuracy and control

**Algorithm**:
```typescript
// Letter to number mapping
const letterValues: Record<string, number> = {
  A: 10, B: 11, C: 12, D: 13, E: 14, F: 15, G: 16, H: 17,
  I: 34, J: 18, K: 19, L: 20, M: 21, N: 22, O: 35, P: 23,
  Q: 24, R: 25, S: 26, T: 27, U: 28, V: 29, W: 32, X: 30,
  Y: 31, Z: 33
};

// Checksum calculation
const weights = [1, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1];
// Multiply each digit by weight, sum, and check modulo 10 equals 0
```

**Reference**: Taiwan Ministry of Interior specifications for national ID format

### 5. Request Validation Strategy

**Decision**: Use `express-validator` package version 7.x

**Rationale**:
- Middleware-based validation integrates cleanly with Express
- Comprehensive validation and sanitization rules
- Built-in support for custom validators
- Clear error message formatting
- TypeScript support

**Alternatives Considered**:
- Joi (requires separate middleware setup)
- Yup (more for client-side validation)
- class-validator (requires decorators and classes)

**Implementation Pattern**:
```typescript
import { body, validationResult } from 'express-validator';

const registrationValidation = [
  body('email').isEmail().normalizeEmail(),
  body('nationalId').custom(validateNationalId),
  body('password').isLength({ min: 8, max: 20 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
];

app.post('/register', registrationValidation, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  // Process registration
});
```

### 6. Verification Code Generation

**Decision**: Use Node.js crypto module to generate 6-digit codes

**Rationale**:
- Built-in crypto.randomInt() provides cryptographically secure random numbers
- No external dependencies needed
- Simple implementation
- Sufficient entropy for 5-minute expiry window (1,000,000 possible codes)

**Implementation**:
```typescript
import crypto from 'crypto';

function generateVerificationCode(): string {
  return crypto.randomInt(100000, 999999).toString();
}
```

**Security Consideration**: With 1,000,000 possible codes and 5-minute expiry, brute force risk is minimal. Rate limiting on verification endpoint provides additional protection.

### 7. Authentication & Session Management

**Decision**: Use JWT (JSON Web Tokens) with `jsonwebtoken` package

**Rationale**:
- Stateless authentication enables horizontal scaling
- No server-side session storage required
- Token includes user ID and verification status
- Can set appropriate expiry (e.g., 24 hours)
- Easy to implement with Express middleware

**Alternatives Considered**:
- Express-session with SQL Server store (adds complexity, requires session table)
- Passport.js (overkill for simple email/password auth)

**Implementation Pattern**:
```typescript
import jwt from 'jsonwebtoken';

// Generate token after login
const token = jwt.sign(
  { userId: user.id, isVerified: user.isVerified },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);

// Verify token middleware
function authenticateToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
}
```

### 8. Database Schema Design

**Decision**: Two tables with proper indexing and constraints

**Tables**:

**users**
```sql
CREATE TABLE users (
  id INT IDENTITY(1,1) PRIMARY KEY,
  national_id NVARCHAR(10) NOT NULL UNIQUE,
  name NVARCHAR(100) NOT NULL,
  email NVARCHAR(255) NOT NULL,
  password_hash NVARCHAR(255) NOT NULL,
  is_verified BIT NOT NULL DEFAULT 0,
  created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
  updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),
  INDEX idx_national_id (national_id),
  INDEX idx_email (email)
);
```

**verification_codes**
```sql
CREATE TABLE verification_codes (
  id INT IDENTITY(1,1) PRIMARY KEY,
  user_id INT NOT NULL FOREIGN KEY REFERENCES users(id) ON DELETE CASCADE,
  code NVARCHAR(6) NOT NULL,
  created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
  expires_at DATETIME2 NOT NULL,
  INDEX idx_user_code (user_id, code),
  INDEX idx_expires_at (expires_at)
);
```

**Rationale**:
- IDENTITY for auto-incrementing IDs
- NVARCHAR for Unicode support (Chinese names)
- DATETIME2 for better precision than DATETIME
- Indexes on national_id and email for fast duplicate checks
- Composite index on user_id + code for verification lookups
- Index on expires_at for efficient expired code cleanup
- Foreign key with CASCADE delete ensures orphaned codes are removed

### 9. Error Handling & Logging

**Decision**: Structured logging with `winston` and custom error classes

**Rationale**:
- Winston provides flexible logging with multiple transports
- Structured logs (JSON) enable better searching and monitoring
- Custom error classes allow consistent error responses
- Separate operational errors from programmer errors

**Implementation Pattern**:
```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

// Custom error classes
class ValidationError extends Error {
  statusCode = 400;
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

class DatabaseError extends Error {
  statusCode = 500;
  constructor(message: string) {
    super(message);
    this.name = 'DatabaseError';
  }
}
```

### 10. Testing Strategy

**Decision**: Jest with Supertest for E2E API testing, separate test database

**Rationale**:
- Jest is the de facto standard for Node.js testing
- Built-in mocking, assertion library, and coverage reporting
- Supertest simplifies HTTP API testing
- Separate test database prevents data corruption
- In-memory SQL Server not practical; use Docker container for tests

**Test Database Setup**:
```typescript
// tests/setup.ts
import { setupTestDatabase, teardownTestDatabase } from './helpers/database';

beforeAll(async () => {
  await setupTestDatabase();
});

afterAll(async () => {
  await teardownTestDatabase();
});

afterEach(async () => {
  // Clean tables between tests
  await cleanupTestData();
});
```

**E2E Test Example**:
```typescript
import request from 'supertest';
import app from '../src/app';

describe('POST /api/auth/register', () => {
  it('should register user with valid data', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        nationalId: 'A123456789',
        name: '王小明',
        email: 'test@example.com',
        password: 'Test1234'
      });
    
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('message');
  });
});
```

## Environment Configuration

**Required Environment Variables**:
```
# Database
DB_SERVER=localhost
DB_USER=sa
DB_PASSWORD=YourStrong@Passw0rd
DB_NAME=duotify_membership

# SendGrid
SENDGRID_API_KEY=SG.xxx
SENDGRID_VERIFIED_SENDER=noreply@duotify.com

# JWT
JWT_SECRET=your-secret-key-change-in-production

# Application
NODE_ENV=development
PORT=3000
LOG_LEVEL=info
```

## Performance Considerations

1. **Connection Pooling**: mssql package handles connection pooling automatically (max 10 connections)
2. **Password Hashing**: bcrypt hashing takes ~250-300ms; acceptable for registration but consider queuing for high volume
3. **Email Sending**: SendGrid API typically responds in < 200ms; implement retry logic for failures
4. **Database Indexes**: Proper indexes on national_id and email ensure < 10ms duplicate checks
5. **Verification Code Cleanup**: Implement scheduled job to delete expired codes (prevent table bloat)

## Security Best Practices

1. **SQL Injection**: Always use parameterized queries with mssql
2. **Password Security**: Never log passwords, use bcrypt with 12+ rounds
3. **JWT Secret**: Use strong random secret (32+ characters), store in environment variable
4. **Rate Limiting**: Implement rate limiting on registration and verification endpoints (e.g., express-rate-limit)
5. **Input Validation**: Sanitize all inputs with express-validator
6. **Error Messages**: Don't leak sensitive info (e.g., "Invalid credentials" instead of "Password incorrect")

## Development Dependencies

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "mssql": "^9.1.1",
    "bcrypt": "^5.1.1",
    "@sendgrid/mail": "^7.7.0",
    "jsonwebtoken": "^9.0.2",
    "express-validator": "^7.0.1",
    "winston": "^3.11.0",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/bcrypt": "^5.0.2",
    "@types/jsonwebtoken": "^9.0.5",
    "typescript": "^5.3.3",
    "jest": "^29.7.0",
    "@types/jest": "^29.5.11",
    "supertest": "^6.3.3",
    "@types/supertest": "^6.0.2",
    "ts-jest": "^29.1.1",
    "ts-node": "^10.9.2"
  }
}
```

## Next Steps

With research complete, proceed to:
1. **Phase 1**: Generate data-model.md, API contracts, and quickstart.md
2. **Phase 2**: Break down into implementation tasks
3. **Implementation**: Follow test-first development workflow

## References

- [mssql package documentation](https://www.npmjs.com/package/mssql)
- [bcrypt best practices](https://github.com/kelektiv/node.bcrypt.js#security-issues-and-concerns)
- [SendGrid Node.js documentation](https://docs.sendgrid.com/for-developers/sending-email/quickstart-nodejs)
- [Taiwan National ID format](https://en.wikipedia.org/wiki/National_identification_number#Taiwan)
- [Express security best practices](https://expressjs.com/en/advanced/best-practice-security.html)
