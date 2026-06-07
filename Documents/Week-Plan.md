# FastAPI Authentication & Authorization - Detailed Learning & Implementation Plan

## Objective

Build a production-ready authentication and authorization system using:

* FastAPI
* PostgreSQL
* SQLAlchemy
* Alembic
* JWT Authentication
* Refresh Tokens
* Email Verification
* Forgot Password
* Role-Based Authorization (RBAC)

---

# Week 1: Backend Foundations

## Goal

Understand FastAPI, PostgreSQL, SQLAlchemy, Alembic, and project structure.

---

## Day 1: FastAPI Basics

### Topics to Learn

#### API Endpoints

```python
@app.get("/")
@app.post("/")
@app.put("/")
@app.delete("/")
```

#### Path Parameters

```python
@app.get("/users/{user_id}")
```

#### Query Parameters

```python
@app.get("/users")
```

Example:

```text
/users?page=1
```

#### Request Body

```python
class UserCreate(BaseModel):
    name: str
```

#### Response Models

```python
response_model=UserResponse
```

### Practice

Build:

* GET /health
* POST /users
* GET /users/{id}

---

## Day 2: Pydantic

### Topics to Learn

#### BaseModel

```python
class User(BaseModel):
    name: str
```

#### Validation

```python
EmailStr
Field()
```

#### Custom Validators

```python
@field_validator
```

### Practice

Validate:

* Email
* Username
* Password

---

## Day 3: PostgreSQL

### Topics to Learn

#### SQL Commands

```sql
SELECT
INSERT
UPDATE
DELETE
```

#### Constraints

```sql
PRIMARY KEY
UNIQUE
NOT NULL
FOREIGN KEY
```

#### Indexes

Understand why indexes improve performance.

### Practice

Create a users table manually.

Perform CRUD operations.

---

## Day 4: SQLAlchemy

### Topics to Learn

#### Engine

```python
create_engine()
```

#### Sessions

```python
SessionLocal()
```

#### Models

```python
class User(Base):
```

#### CRUD Operations

```python
add()
query()
commit()
refresh()
```

### Practice

Build:

* Create User
* Read User
* Update User
* Delete User

---

## Day 5: Alembic

### Topics to Learn

#### Initialize Alembic

```bash
alembic init migrations
```

#### Create Migration

```bash
alembic revision --autogenerate -m "create users table"
```

#### Apply Migration

```bash
alembic upgrade head
```

#### Rollback Migration

```bash
alembic downgrade -1
```

### Practice

Create your first migration.

---

## Day 6: Project Structure

### Learn

Organizing large FastAPI applications.

```text
app/
├── auth/
├── users/
├── database/
├── config/
├── services/
├── schemas/
```

### Practice

Refactor your project.

---

## Day 7: Mini Project

### Build

```text
Register User
Store User
Retrieve User
```

Without authentication.

---

# Week 2: Authentication Fundamentals

## Goal

Understand password hashing and JWT authentication.

---

## Day 8: Password Security

### Topics to Learn

#### Hashing

```python
bcrypt
```

#### Password Verification

```python
verify()
```

### Concepts

* Hashing
* Salting
* Why passwords should never be stored directly

### Practice

Hash passwords before storing them.

---

## Day 9: Authentication Concepts

### Learn

Authentication vs Authorization

#### Authentication

Who are you?

#### Authorization

What are you allowed to do?

### Understand Login Flow

```text
Login
 ↓
Verify Password
 ↓
Generate Token
 ↓
Return Token
```

---

## Day 10: JWT Basics

### Topics to Learn

JWT Structure

```text
Header.Payload.Signature
```

### JWT Claims

```json
{
  "sub": "123",
  "email": "user@gmail.com",
  "role": "user",
  "exp": 1745678901
}
```

### Learn

* sub
* exp
* iat
* secret key
* signing
* verification

---

## Day 11: JWT Creation

### Build

```python
create_access_token()
```

Generate JWT after login.

---

## Day 12: JWT Verification

### Build

```python
verify_token()
```

Learn:

```python
JWTError
ExpiredSignatureError
```

---

## Day 13: Dependency Injection

### Learn

```python
Depends()
```

### Build

```python
get_current_user()
```

### Authentication Flow

```text
Request
 ↓
Extract JWT
 ↓
Validate JWT
 ↓
Fetch User
 ↓
Allow Access
```

---

## Day 14: Mini Project

### Build

```text
Register
Login
Protected Route
```

---

# Week 3: Production Authentication

## Goal

Implement complete login functionality.

---

## Day 15: Registration API

### Build

```http
POST /register
```

### Checks

* Email uniqueness
* Username uniqueness
* Password validation

---

## Day 16: Login API

### Build

```http
POST /login
```

### Response

```json
{
  "access_token": "...",
  "refresh_token": "..."
}
```

---

## Day 17: Refresh Tokens

### Learn

Difference between:

```text
Access Token
Refresh Token
```

### Build

```http
POST /refresh-token
```

---

## Day 18: Logout

### Learn

Token revocation strategy.

### Build

```http
POST /logout
```

---

## Day 19: Current User API

### Build

```http
GET /me
```

Return authenticated user information.

---

## Day 20: Roles

### Learn

```text
USER
ADMIN
```

Add role support.

---

## Day 21: Mini Project

### Complete

```text
Register
Login
Logout
Profile
Refresh Token
```

---

# Week 4: Email Verification & Password Recovery

## Goal

Enable account verification and password recovery.

---

## Day 22: SMTP

### Topics

* SMTP
* Gmail App Password
* Email Sending Basics

### Practice

Send a test email.

---

## Day 23: HTML Email Templates

### Learn

Email templates.

### Practice

Create verification email template.

---

## Day 24: Email Verification

### Build

```http
POST /register
```

Generate verification token.

Send verification email.

### Build

```http
GET /verify-email
```

Verify account.

---

## Day 25: Forgot Password

### Build

```http
POST /forgot-password
```

Generate reset token.

Send email.

---

## Day 26: Reset Password

### Build

```http
POST /reset-password
```

Validate token.

Update password.

---

## Day 27: Change Password

### Build

```http
POST /change-password
```

Requirements:

* User authenticated
* Verify current password
* Update new password

---

## Day 28: Mini Project

### Complete

```text
Email Verification
Forgot Password
Reset Password
Change Password
```

---

# Week 5: Authorization & Security

## Goal

Prepare application for production.

---

## Day 29: RBAC

### Learn

Role-Based Access Control.

```text
USER
ADMIN
SUPER_ADMIN
```

### Build

Admin-only APIs.

---

## Day 30: Permissions

### Build

Custom permission dependencies.

Example:

```python
require_admin()
```

---

## Day 31: Logging

### Learn

```python
logger.info()
logger.warning()
logger.error()
```

### Track

* Login attempts
* User registration
* Password changes

---

## Day 32: Exception Handling

### Learn

```python
HTTPException
```

### Build

Global exception handlers.

Custom exceptions.

---

## Day 33: Environment Variables

### Learn

Store secrets in:

```env
DATABASE_URL=
JWT_SECRET=
SMTP_USERNAME=
SMTP_PASSWORD=
```

### Learn

```python
BaseSettings
```

---

## Day 34: Security Hardening

### Topics

* HTTPS
* CORS
* Rate Limiting
* Secure Headers
* Account Locking
* Password Policies

---

## Day 35: Final Integration

### Verify All Features

```text
✓ Registration
✓ Login
✓ Logout
✓ Access Tokens
✓ Refresh Tokens
✓ Email Verification
✓ Forgot Password
✓ Reset Password
✓ Change Password
✓ Role-Based Authorization
✓ PostgreSQL Integration
✓ SQLAlchemy
✓ Alembic
✓ Logging
✓ Environment Variables
✓ Security Best Practices
```

---

# Final Architecture

```text
Frontend
    ↓
FastAPI
    ↓
Routers
    ↓
Services
    ↓
Authentication Layer
    ↓
Authorization Layer
    ↓
SQLAlchemy
    ↓
PostgreSQL
```

---

# Expected Outcome

After completing this roadmap, you will understand:

* FastAPI Architecture
* PostgreSQL Database Design
* SQLAlchemy ORM
* Alembic Migrations
* JWT Authentication
* Refresh Tokens
* Password Hashing
* Email Verification
* Forgot Password Flow
* Password Reset Flow
* Role-Based Authorization
* Production Security Practices

You will also have a fully functional authentication system that can be reused across future FastAPI projects.
