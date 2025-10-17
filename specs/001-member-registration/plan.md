# Implementation Plan: Member Registration Flow

**Branch**: `001-member-registration` | **Date**: 2025-10-17 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-member-registration/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Implement a secure member registration system for the Duotify membership platform. Users register with their Taiwan National ID, name, email, and password, receive a 6-digit verification code via email (valid for 5 minutes), and can log in before verification with restricted functionality. The system uses Node.js with Express for the REST API backend, SQL Server for data persistence, bcrypt for password hashing, and SendGrid for transactional email delivery.

## Technical Context

**Language/Version**: Node.js 18 LTS or higher  
**Primary Dependencies**: Express.js 4.x, mssql (node-mssql), bcrypt, SendGrid SDK, express-validator  
**Storage**: Microsoft SQL Server 2019 or higher  
**Testing**: Jest for unit/integration testing, Supertest for API endpoint testing  
**Target Platform**: Linux/Windows server environment (Docker compatible)
**Project Type**: Backend REST API only (single project structure)  
**Performance Goals**: 1000 registrations per hour, API p95 < 500ms, email delivery < 30 seconds  
**Constraints**: p95 response time < 500ms, verification code expiry exactly 5 minutes, no auto-login after registration  
**Scale/Scope**: Support 10,000+ concurrent users, horizontal scalability required

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Development Gate
- [x] Feature specification approved with clear acceptance criteria (spec.md complete)
- [x] Performance budgets defined (1000 reg/hr, p95 < 500ms, email < 30s)
- [x] Security risks assessed (password hashing with bcrypt, verification code expiry, SQL injection prevention via parameterized queries)
- [x] Design mockups approved (N/A - backend API only, no UI)

### Code Quality Standards
- **Readability**: TypeScript will be used for type safety and self-documenting code
- **Single Responsibility**: Each route handler, service, and repository will have a single clear purpose
- **Error Handling**: All validation errors, database errors, and external service failures will be explicitly handled with context
- **Type Safety**: Strict TypeScript configuration with no implicit any

### Testing Standards
- **Test Coverage**: Minimum 80% for business logic, 100% for critical paths (authentication, verification)
- **Test Pyramid**: 70% unit tests, 20% integration tests, 10% E2E API tests
- **Contract Testing**: All API endpoints will have contract tests using Supertest

### Performance Requirements
- **API Response Times**: Target p95 < 500ms (monitored per endpoint)
- **Database Performance**: All queries < 100ms with proper indexing on national_id and email
- **Scalability**: Stateless design for horizontal scaling

### Initial Assessment (Pre-Phase 0)
**Status**: ✅ PASS - No constitutional violations identified. Project follows single backend structure with clear separation of concerns (routes, services, repositories). Test-first development will be followed.

### Post-Phase 1 Re-evaluation

**Code Quality Standards**: ✅ PASS
- TypeScript types defined in data-model.md ensure type safety
- Layered architecture (routes → services → repositories) enforces single responsibility
- Error handling strategy documented in research.md with custom error classes

**Testing Standards**: ✅ PASS
- Test strategy defined: Jest + Supertest, 70/20/10 test pyramid
- Contract tests defined in OpenAPI specification
- Separate test database setup documented in quickstart.md

**Performance Requirements**: ✅ PASS
- Database indexes planned for optimal query performance (< 10ms lookups)
- Connection pooling configured (max 10 connections)
- Performance targets documented: p95 < 500ms, 1000 registrations/hour

**Architecture Review**: ✅ PASS
- Single backend project structure (no unnecessary complexity)
- Standard REST API patterns per OpenAPI spec
- Stateless JWT authentication enables horizontal scaling

**Final Status**: ✅ ALL GATES PASSED - Ready to proceed to Phase 2 (Task Breakdown)

## Project Structure

### Documentation (this feature)

```
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```
src/
├── config/               # Configuration management
│   ├── database.ts      # SQL Server connection setup
│   ├── email.ts         # SendGrid configuration
│   └── app.ts           # Express app configuration
├── models/              # Data models and types
│   ├── User.ts          # User entity type definitions
│   └── VerificationCode.ts  # Verification code entity
├── repositories/        # Data access layer
│   ├── userRepository.ts
│   └── verificationCodeRepository.ts
├── services/            # Business logic layer
│   ├── registrationService.ts    # Registration orchestration
│   ├── verificationService.ts    # Email verification logic
│   ├── emailService.ts           # SendGrid email sending
│   └── validationService.ts      # Taiwan national ID, password validation
├── routes/              # API route handlers
│   ├── authRoutes.ts    # Registration and login endpoints
│   └── verificationRoutes.ts     # Verification code endpoints
├── middleware/          # Express middleware
│   ├── errorHandler.ts  # Global error handling
│   ├── validation.ts    # Request validation middleware
│   └── auth.ts          # Authentication middleware (JWT)
├── utils/               # Utility functions
│   ├── nationalIdValidator.ts    # Taiwan ID validation logic
│   └── passwordValidator.ts      # Password complexity validation
└── server.ts            # Application entry point

tests/
├── unit/                # Unit tests (70%)
│   ├── services/
│   ├── utils/
│   └── repositories/
├── integration/         # Integration tests (20%)
│   ├── database/
│   └── email/
└── e2e/                 # End-to-end API tests (10%)
    └── registration.test.ts

database/
├── migrations/          # SQL Server migration scripts
│   ├── 001_create_users_table.sql
│   └── 002_create_verification_codes_table.sql
└── seeds/               # Test data seeds
    └── dev_users.sql
```

**Structure Decision**: Single backend project structure chosen as this is a backend-only REST API. The layered architecture (routes → services → repositories) provides clear separation of concerns and testability. Database migrations are managed separately for SQL Server compatibility.

## Complexity Tracking

*No constitutional violations requiring justification. This section intentionally left empty.*

---

## Phase Completion Summary

### ✅ Phase 0: Research & Analysis (COMPLETE)

**Deliverable**: `research.md`

**Key Decisions Made**:
1. **Database Driver**: mssql (node-mssql) v9.x for SQL Server integration
2. **Password Security**: bcrypt with 12 salt rounds
3. **Email Service**: SendGrid (@sendgrid/mail SDK v7.x)
4. **Validation**: express-validator for request validation
5. **Authentication**: JWT with jsonwebtoken package
6. **Taiwan ID Validation**: Custom implementation with checksum algorithm
7. **Verification Codes**: Crypto module for secure 6-digit code generation
8. **Logging**: Winston for structured logging
9. **Testing**: Jest + Supertest with separate test database
10. **Error Handling**: Custom error classes with consistent response format

**Technical Unknowns Resolved**: All "NEEDS CLARIFICATION" items from Technical Context addressed

### ✅ Phase 1: Design & Contracts (COMPLETE)

**Deliverables**:
- `data-model.md` - Database schema, entities, relationships, validation rules
- `contracts/api-spec.yaml` - OpenAPI 3.0 REST API specification
- `quickstart.md` - Developer onboarding and setup guide
- `.github/copilot-instructions.md` - Updated agent context

**Design Artifacts Created**:
1. **Database Schema**: Two tables (users, verification_codes) with proper indexes and foreign keys
2. **API Endpoints**: 4 REST endpoints (register, login, verify, profile)
3. **Data Models**: TypeScript interfaces for User, VerificationCode, and DTOs
4. **Error Responses**: Standardized error format with codes
5. **Project Structure**: Layered architecture (routes → services → repositories)

**Constitution Re-check**: ✅ All gates passed (see Post-Phase 1 Re-evaluation above)

---

## Next Steps

### 🔜 Phase 2: Task Breakdown (Use `/speckit.tasks`)

The implementation plan is complete. To proceed with implementation:

1. **Run**: `/speckit.tasks` to generate `tasks.md`
   - Tasks will be organized by user story priority (P1, P2, P3)
   - Each task will include test requirements per TDD workflow
   - Implementation order will follow constitution's test-first approach

2. **Development Workflow**:
   - Follow quickstart.md to set up local environment
   - Implement tasks in priority order
   - Write tests first (Red → Green → Refactor)
   - Ensure all constitution gates pass before merge

3. **Quality Gates**:
   - Run tests: `npm test` (must pass with 80%+ coverage)
   - Lint code: `npm run lint` (must pass)
   - Type check: `npm run type-check` (no errors)
   - Performance: Verify p95 < 500ms on API endpoints

---

## Artifacts Reference

| Document | Location | Purpose |
|----------|----------|---------|
| Feature Spec | `spec.md` | Requirements and user stories |
| Implementation Plan | `plan.md` | This document - technical architecture |
| Research | `research.md` | Technology choices and rationale |
| Data Model | `data-model.md` | Database schema and entities |
| API Contracts | `contracts/api-spec.yaml` | REST API specification (OpenAPI 3.0) |
| Quickstart | `quickstart.md` | Developer setup guide |
| Tasks | `tasks.md` | NOT YET CREATED - Run `/speckit.tasks` |

---

**Plan Status**: ✅ COMPLETE - Ready for task breakdown and implementation

