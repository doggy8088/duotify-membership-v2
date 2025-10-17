# Tasks: Member Registration Flow

**Input**: Design documents from `/specs/001-member-registration/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/api-spec.yaml

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions
- Single project structure: `src/`, `tests/` at repository root
- Database migrations: `database/migrations/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Initialize Node.js project with package.json and TypeScript configuration
- [X] T002 Install core dependencies: express, typescript, mssql, bcrypt, @sendgrid/mail, express-validator, jsonwebtoken, winston
- [X] T003 [P] Install dev dependencies: jest, supertest, @types packages, ts-node, nodemon
- [X] T004 [P] Configure TypeScript (tsconfig.json) with strict mode and ES2020 target
- [X] T005 [P] Configure Jest (jest.config.js) for TypeScript support
- [X] T006 [P] Setup ESLint and Prettier configuration files
- [X] T007 Create project directory structure: src/{config,models,repositories,services,routes,middleware,utils}, tests/{unit,integration,e2e}, database/migrations
- [X] T008 [P] Create .env.example file with required environment variables
- [X] T009 [P] Create .gitignore file for node_modules, .env, build artifacts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T010 Create database migration 001_create_users_table.sql in database/migrations/
- [X] T011 Create database migration 002_create_verification_codes_table.sql in database/migrations/
- [X] T012 [P] Implement database connection config in src/config/database.ts with connection pooling
- [X] T013 [P] Implement SendGrid email config in src/config/email.ts
- [X] T014 [P] Implement Express app configuration in src/config/app.ts with middleware setup
- [X] T015 Create User model types in src/models/User.ts (User, UserRegistrationInput, UserDTO, UserLoginInput)
- [X] T016 [P] Create VerificationCode model types in src/models/VerificationCode.ts
- [X] T017 Implement global error handler middleware in src/middleware/errorHandler.ts
- [X] T018 [P] Implement validation middleware in src/middleware/validation.ts using express-validator
- [X] T019 [P] Implement JWT authentication middleware in src/middleware/auth.ts
- [X] T020 Create custom error classes in src/utils/errors.ts (ValidationError, DuplicateError, NotFoundError)
- [X] T021 [P] Configure Winston logger in src/config/logger.ts with structured logging
- [X] T022 Create application entry point src/server.ts with Express setup and error handling

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - 基本帳號註冊 (Priority: P1) 🎯 MVP

**Goal**: Enable users to register accounts with national ID, name, email, and password. System validates input, creates account, and sends verification code.

**Independent Test**: Submit complete registration form, verify account is created and user can log in (even if email verification not yet implemented).

### Implementation for User Story 1

- [X] T023 [P] [US1] Implement Taiwan national ID validator in src/utils/nationalIdValidator.ts with checksum validation
- [X] T024 [P] [US1] Implement password validator in src/utils/passwordValidator.ts (8-20 chars, mixed case, digit)
- [X] T025 [US1] Implement userRepository.createUser() in src/repositories/userRepository.ts with parameterized queries
- [X] T026 [US1] Implement userRepository.findByNationalId() in src/repositories/userRepository.ts
- [X] T027 [P] [US1] Implement userRepository.findById() in src/repositories/userRepository.ts
- [X] T028 [US1] Implement registrationService.registerUser() in src/services/registrationService.ts with validation and bcrypt hashing
- [X] T029 [US1] Implement emailService.sendVerificationCode() in src/services/emailService.ts using SendGrid SDK
- [X] T030 [US1] Implement verificationCodeRepository.createVerificationCode() in src/repositories/verificationCodeRepository.ts
- [X] T031 [US1] Create POST /api/auth/register endpoint in src/routes/authRoutes.ts with input validation
- [X] T032 [US1] Implement POST /api/auth/login endpoint in src/routes/authRoutes.ts with JWT token generation
- [X] T033 [US1] Add registration validation rules: national ID format, password complexity, email format
- [X] T034 [US1] Add error handling for duplicate national ID with specific error code DUPLICATE_NATIONAL_ID
- [X] T035 [US1] Add logging for registration events (success, validation failures, duplicates)

### Tests for User Story 1

- [X] T036 [P] [US1] Unit test for nationalIdValidator.ts covering valid/invalid formats and checksums in tests/unit/utils/nationalIdValidator.test.ts
- [X] T037 [P] [US1] Unit test for passwordValidator.ts covering all password rules in tests/unit/utils/passwordValidator.test.ts
- [ ] T038 [P] [US1] Unit test for registrationService.registerUser() in tests/unit/services/registrationService.test.ts
- [ ] T039 [US1] Integration test for database user creation in tests/integration/database/userRepository.test.ts
- [ ] T040 [US1] E2E test for POST /api/auth/register endpoint (success case) in tests/e2e/registration.test.ts
- [ ] T041 [US1] E2E test for POST /api/auth/register with validation errors in tests/e2e/registration.test.ts
- [ ] T042 [US1] E2E test for POST /api/auth/register with duplicate national ID in tests/e2e/registration.test.ts
- [ ] T043 [US1] E2E test for POST /api/auth/login with valid credentials in tests/e2e/registration.test.ts

**Checkpoint**: At this point, User Story 1 should be fully functional - users can register and login

---

## Phase 4: User Story 2 - E-Mail 驗證碼發送與驗證 (Priority: P2)

**Goal**: Users receive 6-digit verification codes via email after registration and can verify their accounts within 5 minutes.

**Independent Test**: After basic registration works, test verification code generation, email sending, code input, and account status update independently.

### Implementation for User Story 2

- [X] T044 [US2] Implement 6-digit code generation using crypto.randomInt() in src/services/verificationService.ts
- [X] T045 [US2] Implement verificationCodeRepository.findValidCode() in src/repositories/verificationCodeRepository.ts with expiry check
- [X] T046 [P] [US2] Implement verificationCodeRepository.deleteCode() in src/repositories/verificationCodeRepository.ts
- [X] T047 [P] [US2] Implement verificationCodeRepository.deleteAllCodesForUser() in src/repositories/verificationCodeRepository.ts
- [X] T048 [US2] Implement verificationService.verifyCode() in src/services/verificationService.ts with expiry validation
- [X] T049 [US2] Implement userRepository.updateVerificationStatus() in src/repositories/userRepository.ts
- [X] T050 [US2] Create POST /api/verification/verify endpoint in src/routes/verificationRoutes.ts
- [X] T051 [US2] Integrate verification code sending into registration flow in registrationService.ts
- [X] T052 [US2] Add error handling for invalid/expired verification codes with specific error codes
- [X] T053 [US2] Add logging for verification events (sent, verified, expired, invalid attempts)

### Tests for User Story 2

- [ ] T054 [P] [US2] Unit test for 6-digit code generation in tests/unit/services/verificationService.test.ts
- [ ] T055 [P] [US2] Unit test for code expiry logic in tests/unit/services/verificationService.test.ts
- [ ] T056 [US2] Integration test for verification code creation and deletion in tests/integration/database/verificationCodeRepository.test.ts
- [ ] T057 [US2] E2E test for POST /api/verification/verify with valid code in tests/e2e/verification.test.ts
- [ ] T058 [US2] E2E test for POST /api/verification/verify with expired code in tests/e2e/verification.test.ts
- [ ] T059 [US2] E2E test for POST /api/verification/verify with incorrect code in tests/e2e/verification.test.ts
- [ ] T060 [US2] E2E test for verification code email sending in tests/e2e/registration.test.ts

**Checkpoint**: At this point, User Stories 1 AND 2 should both work - users can register, receive codes, and verify

---

## Phase 5: User Story 3 - 未驗證帳號登入與功能限制 (Priority: P3)

**Goal**: Unverified users can login but have restricted functionality. They can complete verification anytime after login to unlock all features.

**Independent Test**: After registration and verification work, test unverified account login, function restrictions, and post-login verification independently.

### Implementation for User Story 3

- [X] T061 [US3] Enhance JWT authentication middleware to check is_verified status in src/middleware/auth.ts
- [X] T062 [US3] Create requireVerified middleware in src/middleware/auth.ts to restrict unverified users
- [X] T063 [US3] Create GET /api/user/profile endpoint in src/routes/userRoutes.ts (requires authentication)
- [X] T064 [US3] Apply requireVerified middleware to protected endpoints (example: profile endpoint)
- [X] T065 [US3] Add user status indicator in login response (is_verified field in JWT payload)
- [X] T066 [US3] Add clear error messages for unverified users attempting restricted actions
- [X] T067 [US3] Update POST /api/verification/verify to work for authenticated users (not just post-registration)
- [X] T068 [US3] Add logging for restricted access attempts by unverified users

### Tests for User Story 3

- [ ] T069 [P] [US3] Unit test for requireVerified middleware in tests/unit/middleware/auth.test.ts
- [ ] T070 [US3] E2E test for unverified user login success in tests/e2e/unverifiedAccess.test.ts
- [ ] T071 [US3] E2E test for unverified user accessing restricted endpoint (should fail) in tests/e2e/unverifiedAccess.test.ts
- [ ] T072 [US3] E2E test for verified user accessing restricted endpoint (should succeed) in tests/e2e/unverifiedAccess.test.ts
- [ ] T073 [US3] E2E test for unverified user completing verification after login in tests/e2e/unverifiedAccess.test.ts

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T074 [P] Create cleanup job for expired verification codes in src/utils/cleanupJob.ts
- [ ] T075 [P] Add API documentation comments to all endpoints
- [ ] T076 [P] Add request logging middleware for all API calls
- [ ] T077 Code review and refactoring pass for consistency
- [ ] T078 Performance testing: Verify p95 response time < 500ms for all endpoints
- [ ] T079 Load testing: Verify system handles 1000 registrations per hour
- [ ] T080 Security audit: SQL injection prevention, password hashing verification
- [X] T081 [P] Create README.md with API usage examples
- [ ] T082 Verify all success criteria from spec.md are met
- [ ] T083 Run full test suite and ensure 80%+ coverage
- [ ] T084 Validate against quickstart.md setup guide

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Integrates with US1 but independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Integrates with US1/US2 but independently testable

### Within Each User Story

- Implementation before tests (though TDD is recommended)
- Utilities and validators before services
- Repositories before services
- Services before routes
- Routes before E2E tests
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests marked [P] within a story can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (T023-T043)
   - Developer B: User Story 2 (T044-T060)
   - Developer C: User Story 3 (T061-T073)
3. Stories complete and integrate independently

---

## Testing Strategy

### Test-First Development (Recommended)

For each task group:
1. Write tests first (marked as unit/integration/e2e tests)
2. Verify tests FAIL
3. Implement feature
4. Verify tests PASS
5. Refactor if needed

### Test Coverage Goals

- **Unit Tests**: 70% of test effort - Focus on utils, validators, services
- **Integration Tests**: 20% of test effort - Focus on database operations
- **E2E Tests**: 10% of test effort - Focus on API endpoint workflows

### Critical Test Paths

1. Valid registration → Account created → Email sent → Login works
2. Invalid input → Proper error codes returned
3. Duplicate national ID → Rejected with DUPLICATE_NATIONAL_ID error
4. Valid verification code → Account verified → All features unlocked
5. Expired verification code → Rejected with clear error message
6. Unverified user → Login works → Restricted features blocked

---

## Quality Gates

Before considering feature complete:

- [ ] All tests passing with 80%+ coverage
- [ ] All API endpoints documented in api-spec.yaml
- [ ] Performance targets met (p95 < 500ms, 1000 reg/hr)
- [ ] Security audit passed (no SQL injection, proper password hashing)
- [ ] Error handling comprehensive with clear error messages
- [ ] Logging implemented for all critical operations
- [ ] Code reviewed and refactored
- [ ] quickstart.md validated by fresh developer setup

---

## Notes

- [P] tasks = different files, no dependencies, can run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Database migrations must be run before any user story implementation
- SendGrid API key required for email functionality (configure in .env)
- SQL Server connection string required (configure in .env)
