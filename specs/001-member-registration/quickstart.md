# Quickstart Guide: Member Registration API

**Feature**: 001-member-registration  
**Last Updated**: 2025-10-17

## Overview

This guide helps developers quickly set up and start working on the member registration feature. Follow these steps to get the development environment running and understand the project structure.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: Version 18 LTS or higher ([Download](https://nodejs.org/))
- **SQL Server**: 2019 or higher ([Download](https://www.microsoft.com/en-us/sql-server/sql-server-downloads))
  - Alternative: SQL Server Express (free) or Docker container
- **Git**: For version control
- **Code Editor**: VS Code recommended with extensions:
  - ESLint
  - Prettier
  - REST Client (for testing APIs)

## Initial Setup

### 1. Clone and Install Dependencies

```bash
# Navigate to project directory
cd duotify-membership-v2

# Install dependencies
npm install

# Install development dependencies
npm install --save-dev
```

### 2. Database Setup

#### Option A: Local SQL Server

```bash
# Connect to SQL Server using sqlcmd or SQL Server Management Studio (SSMS)
sqlcmd -S localhost -U sa

# Create database
CREATE DATABASE duotify_membership;
GO

# Run migrations
npm run migrate
```

#### Option B: Docker SQL Server

```bash
# Pull and run SQL Server in Docker
docker run -e "ACCEPT_EULA=Y" -e "SA_PASSWORD=YourStrong@Passw0rd" \
  -p 1433:1433 --name sql_server \
  -d mcr.microsoft.com/mssql/server:2019-latest

# Wait for container to be ready (check logs)
docker logs sql_server

# Create database
docker exec -it sql_server /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P "YourStrong@Passw0rd" \
  -Q "CREATE DATABASE duotify_membership;"

# Run migrations
npm run migrate
```

### 3. Environment Configuration

Create a `.env` file in the project root:

```env
# Database Configuration
DB_SERVER=localhost
DB_USER=sa
DB_PASSWORD=YourStrong@Passw0rd
DB_NAME=duotify_membership

# SendGrid Configuration (for email)
# Get API key from: https://app.sendgrid.com/settings/api_keys
SENDGRID_API_KEY=SG.your_api_key_here
SENDGRID_VERIFIED_SENDER=noreply@duotify.com

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars

# Application Configuration
NODE_ENV=development
PORT=3000
LOG_LEVEL=debug

# Test Database (optional, for running tests)
TEST_DB_NAME=duotify_membership_test
```

**Important**: 
- Never commit `.env` file to version control
- Use strong, unique values for production
- SendGrid requires sender email verification before sending

### 4. Verify Setup

```bash
# Run database migrations
npm run migrate

# Run tests to verify everything works
npm test

# Start development server
npm run dev
```

If successful, you should see:
```
🚀 Server running on http://localhost:3000
✓ Database connected
✓ SendGrid configured
```

## Project Structure

```
duotify-membership-v2/
├── src/
│   ├── config/          # Configuration files
│   ├── models/          # TypeScript interfaces
│   ├── repositories/    # Database access layer
│   ├── services/        # Business logic
│   ├── routes/          # API endpoints
│   ├── middleware/      # Express middleware
│   ├── utils/           # Helper functions
│   └── server.ts        # Entry point
├── tests/               # Test files
├── database/            # SQL migrations and seeds
├── specs/               # Feature specifications and design docs
└── .env                 # Environment variables (not in git)
```

## Development Workflow

### Running the Development Server

```bash
# Start with hot reload
npm run dev

# Server will restart automatically when you save files
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- registration.test.ts

# Generate coverage report
npm run test:coverage
```

### Database Migrations

```bash
# Create new migration
npm run migrate:create -- migration_name

# Run pending migrations
npm run migrate

# Rollback last migration
npm run migrate:rollback
```

## API Testing

### Using cURL

#### Register a new user
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nationalId": "A123456789",
    "name": "王小明",
    "email": "test@example.com",
    "password": "Test1234"
  }'
```

#### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "nationalId": "A123456789",
    "password": "Test1234"
  }'
```

#### Verify email (requires JWT token from login)
```bash
curl -X POST http://localhost:3000/api/verification/verify \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "code": "123456"
  }'
```

#### Get current user profile
```bash
curl -X GET http://localhost:3000/api/users/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Using REST Client (VS Code Extension)

Create a file `test-api.http`:

```http
### Register User
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "nationalId": "A123456789",
  "name": "王小明",
  "email": "test@example.com",
  "password": "Test1234"
}

### Login
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "nationalId": "A123456789",
  "password": "Test1234"
}

### Verify Email
POST http://localhost:3000/api/verification/verify
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN_HERE

{
  "code": "123456"
}

### Get Profile
GET http://localhost:3000/api/users/me
Authorization: Bearer YOUR_TOKEN_HERE
```

Click "Send Request" above each request to execute.

## Common Development Tasks

### Adding a New Endpoint

1. Define route in `src/routes/`
2. Implement handler with validation
3. Add service logic in `src/services/`
4. Add repository method if database access needed
5. Write tests in `tests/`

Example:
```typescript
// src/routes/authRoutes.ts
router.post('/register', 
  registrationValidation,
  asyncHandler(async (req, res) => {
    const result = await registrationService.register(req.body);
    res.status(201).json(result);
  })
);
```

### Adding Database Migration

```bash
# Create migration file
npm run migrate:create -- add_user_phone_number

# Edit database/migrations/XXX_add_user_phone_number.sql
# Add your SQL changes

# Run migration
npm run migrate
```

### Debugging

```bash
# Run with Node.js debugger
npm run dev:debug

# Then attach VS Code debugger (F5)
```

VS Code `launch.json`:
```json
{
  "type": "node",
  "request": "attach",
  "name": "Attach to Dev Server",
  "port": 9229,
  "restart": true,
  "skipFiles": ["<node_internals>/**"]
}
```

## Troubleshooting

### Database Connection Fails

**Error**: `Connection refused` or `Login failed`

**Solutions**:
1. Verify SQL Server is running: `docker ps` or check Windows Services
2. Check credentials in `.env` file
3. Ensure SQL Server accepts TCP/IP connections
4. For Docker: Verify port mapping `-p 1433:1433`

### SendGrid Emails Not Sending

**Error**: `Unauthorized` or `403 Forbidden`

**Solutions**:
1. Verify API key in `.env` is correct
2. Confirm sender email is verified in SendGrid dashboard
3. Check SendGrid account status (not suspended)
4. For development: Use SendGrid sandbox mode or mock email service

### Tests Failing

**Error**: Tests timeout or fail unexpectedly

**Solutions**:
1. Ensure test database is created: `CREATE DATABASE duotify_membership_test`
2. Run migrations on test database
3. Clear test data: `npm run test:clean`
4. Check for port conflicts (another server running on 3000)

### Port Already in Use

**Error**: `EADDRINUSE: address already in use :::3000`

**Solutions**:
```bash
# Find process using port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac:
lsof -ti:3000 | xargs kill -9

# Or change PORT in .env
PORT=3001
```

## Next Steps

1. **Read the Spec**: Review `/specs/001-member-registration/spec.md` for requirements
2. **Study Architecture**: Check `/specs/001-member-registration/data-model.md` and `research.md`
3. **Review API Contracts**: See `/specs/001-member-registration/contracts/api-spec.yaml`
4. **Start Coding**: Follow Test-Driven Development (TDD):
   - Write failing test
   - Implement minimum code to pass
   - Refactor
5. **Run Quality Checks**: `npm run lint && npm test && npm run build`

## Useful Commands Reference

```bash
# Development
npm run dev              # Start dev server with hot reload
npm run dev:debug        # Start with debugger

# Testing
npm test                 # Run all tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Generate coverage report

# Database
npm run migrate          # Run migrations
npm run migrate:rollback # Rollback last migration
npm run migrate:reset    # Reset database (caution!)

# Code Quality
npm run lint             # Run ESLint
npm run format           # Run Prettier
npm run type-check       # TypeScript type checking

# Build
npm run build            # Compile TypeScript to JavaScript
npm start                # Run compiled production build
```

## Resources

- **API Documentation**: `/specs/001-member-registration/contracts/api-spec.yaml`
- **Data Model**: `/specs/001-member-registration/data-model.md`
- **Research Notes**: `/specs/001-member-registration/research.md`
- **Express.js Docs**: https://expressjs.com/
- **mssql Package**: https://www.npmjs.com/package/mssql
- **SendGrid API**: https://docs.sendgrid.com/for-developers/sending-email/quickstart-nodejs
- **Jest Testing**: https://jestjs.io/docs/getting-started

## Support

For questions or issues:
1. Check the troubleshooting section above
2. Review the `/specs/001-member-registration/` documentation
3. Ask the team in the development channel
4. Create an issue in the repository

---

**Happy coding!** 🚀
