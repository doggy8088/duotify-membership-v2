# Duotify Membership Registration System

Backend REST API for member registration with email verification.

## Features

- User registration with Taiwan National ID validation
- Email verification with 6-digit codes (5-minute expiry)
- JWT-based authentication
- Unverified users can login with restricted functionality
- Password security with bcrypt hashing
- SQL Server database integration
- SendGrid email service

## Tech Stack

- **Runtime**: Node.js 18 LTS or higher
- **Framework**: Express.js 5.x
- **Language**: TypeScript
- **Database**: Microsoft SQL Server 2019+
- **Email**: SendGrid
- **Testing**: Jest, Supertest
- **Authentication**: JWT (jsonwebtoken)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- SQL Server 2019+ running
- SendGrid API key

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd duotify-membership-v2
```

2. Install dependencies
```bash
npm install
```

3. Configure environment variables
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Run database migrations
```bash
# Connect to your SQL Server and run migrations in order:
# database/migrations/001_create_users_table.sql
# database/migrations/002_create_verification_codes_table.sql
```

5. Build the project
```bash
npm run build
```

6. Start the server
```bash
npm start
# Or for development with hot reload:
npm run dev
```

## API Endpoints

### POST /api/auth/register
Register a new user account.

**Request Body:**
```json
{
  "nationalId": "A123456789",
  "name": "王小明",
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**Response (201):**
```json
{
  "message": "Registration successful. Please check your email for verification code.",
  "userId": 42
}
```

### POST /api/auth/login
Login with credentials.

**Request Body:**
```json
{
  "nationalId": "A123456789",
  "password": "SecurePass123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 42,
    "nationalId": "A123456789",
    "name": "王小明",
    "email": "user@example.com",
    "isVerified": false,
    "createdAt": "2025-10-17T10:30:00Z"
  }
}
```

### POST /api/verification/verify
Verify email with 6-digit code (requires authentication).

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "code": "123456"
}
```

**Response (200):**
```json
{
  "message": "Email verified successfully. Full functionality now enabled.",
  "isVerified": true
}
```

### GET /api/users/me
Get current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": 42,
  "nationalId": "A123456789",
  "name": "王小明",
  "email": "user@example.com",
  "isVerified": true,
  "createdAt": "2025-10-17T10:30:00Z"
}
```

### GET /health
Health check endpoint.

**Response (200):**
```json
{
  "status": "ok",
  "timestamp": "2025-10-17T12:00:00.000Z"
}
```

## Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## Development

```bash
# Start development server with hot reload
npm run dev

# Lint code
npm run lint

# Fix lint issues
npm run lint:fix

# Format code
npm run format

# Type check
npm run type-check
```

## Project Structure

```
src/
├── config/              # Configuration files
├── models/              # TypeScript type definitions
├── repositories/        # Database access layer
├── services/            # Business logic
├── routes/              # API route handlers
├── middleware/          # Express middleware
├── utils/               # Utility functions
└── server.ts            # Application entry point

tests/
├── unit/                # Unit tests
├── integration/         # Integration tests
└── e2e/                 # End-to-end tests

database/
├── migrations/          # SQL migration scripts
└── seeds/               # Test data seeds
```

## Error Codes

- `VALIDATION_ERROR` - Input validation failed
- `INVALID_NATIONAL_ID` - Invalid Taiwan National ID format
- `INVALID_PASSWORD` - Password doesn't meet requirements
- `DUPLICATE_NATIONAL_ID` - National ID already registered
- `INVALID_CREDENTIALS` - Login failed
- `INVALID_CODE` - Verification code invalid or expired
- `ALREADY_VERIFIED` - Email already verified
- `UNAUTHORIZED` - Authentication required
- `FORBIDDEN` - Access forbidden (requires verification)
- `NOT_FOUND` - Resource not found
- `INTERNAL_ERROR` - Server error

## License

ISC
