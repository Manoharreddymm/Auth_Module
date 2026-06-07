# FastAPI Authentication & Authorization Learning and Implementation Roadmap

## Goal

Build a production-ready authentication and authorization system using:

* FastAPI
* PostgreSQL
* SQLAlchemy
* JWT
* SMTP Email Service
* Role-Based Access Control (RBAC)

### Features

* User Registration
* Login
* Logout
* Email Verification
* JWT Authentication
* Refresh Tokens
* Forgot Password
* Change Password
* Role-Based Authorization
* Protected APIs

---

# Phase 1: Foundation Knowledge

## Learn HTTP Basics

### HTTP Methods

* GET
* POST
* PUT
* PATCH
* DELETE

### Examples

```http
POST /register
POST /login
GET /profile
```

### HTTP Status Codes

| Code | Meaning               |
| ---- | --------------------- |
| 200  | Success               |
| 201  | Created               |
| 400  | Bad Request           |
| 401  | Unauthorized          |
| 403  | Forbidden             |
| 404  | Not Found             |
| 500  | Internal Server Error |

### Request Lifecycle

```text
Client
  ↓
API
  ↓
Database
  ↓
Response
```

---

# Phase 2: PostgreSQL

## Learn

### Creating Tables

Users table should contain:

* id
* email
* username
* password_hash
* role
* is_active
* is_verified
* created_at

### SQL Operations

* INSERT
* SELECT
* UPDATE
* DELETE
* JOIN
* Indexes
* Unique Constraints

### Practice

* Create users table manually
* Perform CRUD operations
* Add indexes
* Add constraints

---

# Phase 3: SQLAlchemy

## Learn

### Models

```python
class User(Base):
    __tablename__ = "users"
```

### Sessions

Database session management.

### Relationships

* One-to-Many
* Many-to-One
* Foreign Keys

### CRUD Operations

* Create user
* Read user
* Update user
* Delete user

---

# Phase 4: Pydantic

## Request Models

```python
class UserCreate(BaseModel):
    email: EmailStr
    password: str
```

## Separate Models

### Input Schemas

* UserCreate
* LoginRequest
* ForgotPasswordRequest

### Output Schemas

* UserResponse
* ProfileResponse

### Database Models

* User
* RefreshToken

### Rule

Never expose:

```python
password_hash
```

---

# Phase 5: Password Security

## Why Not Store Plain Passwords?

### Bad

```python
password = "admin123"
```

### Good

```python
password_hash = bcrypt_hash
```

## Learn

* bcrypt
* passlib
* hashing
* salting
* password verification

### Flow

```text
User Password
      ↓
Hash Password
      ↓
Store in Database
```

Login:

```text
Entered Password
      ↓
Verify Against Hash
      ↓
Grant Access
```

---

# Phase 6: JWT Authentication

## JWT Structure

```text
Header.Payload.Signature
```

### Example Payload

```json
{
  "sub": "123",
  "email": "user@gmail.com",
  "role": "user",
  "exp": 1745678901
}
```

## Learn

* JWT Claims
* Secret Keys
* Signing
* Verification
* Expiration

### Libraries

```bash
pip install python-jose
```

or

```bash
pip install PyJWT
```

---

# Phase 7: FastAPI Dependency Injection

## Learn

```python
Depends()
```

Example:

```python
@app.get("/profile")
async def profile(
    current_user=Depends(get_current_user)
):
    pass
```

### Flow

```text
Request
   ↓
Extract JWT
   ↓
Validate JWT
   ↓
Get User
   ↓
Return User
```

---

# Phase 8: Email Sending

## Use Cases

* Account Verification
* Forgot Password
* Password Reset

## Learn

* SMTP
* App Passwords
* HTML Emails
* Email Templates

### Workflow

```text
Register
   ↓
Generate Verification Token
   ↓
Send Email
   ↓
User Clicks Link
   ↓
Verify Account
```

---

# Phase 9: Authorization

## Authentication

Who are you?

## Authorization

What can you do?

### Roles

```text
USER
ADMIN
SUPER_ADMIN
```

### Examples

#### USER

* View profile

#### ADMIN

* Manage users

#### SUPER_ADMIN

* Manage admins

Store role in JWT token.

---

# Phase 10: Refresh Tokens

## Problem

Access tokens expire.

## Solution

Refresh Tokens

### Flow

```text
Login
   ↓
Access Token (15 mins)
Refresh Token (7 days)
```

When access token expires:

```text
Use Refresh Token
       ↓
Generate New Access Token
```

Store refresh tokens in database.

---

# Phase 11: Security

## Learn

* HTTPS
* CORS
* Rate Limiting
* CSRF
* Brute Force Protection
* Secure Headers
* Token Expiry
* Account Locking
* Password Policies

---

# Database Design

## users

```sql
id UUID PRIMARY KEY
email VARCHAR UNIQUE
username VARCHAR
password_hash TEXT
role VARCHAR
is_active BOOLEAN
is_verified BOOLEAN
created_at TIMESTAMP
updated_at TIMESTAMP
verification_token TEXT
verification_token_expiry TIMESTAMP
```

## password_reset_tokens

```sql
id UUID PRIMARY KEY
user_id UUID
token TEXT
expires_at TIMESTAMP
is_used BOOLEAN
created_at TIMESTAMP
```

## refresh_tokens

```sql
id UUID PRIMARY KEY
user_id UUID
token TEXT
expires_at TIMESTAMP
created_at TIMESTAMP
is_revoked BOOLEAN
```

---

# Recommended Project Structure

```text
app/
│
├── main.py
│
├── config/
│   └── settings.py
│
├── database/
│   ├── connection.py
│   └── models.py
│
├── auth/
│   ├── jwt_handler.py
│   ├── password_utils.py
│   ├── dependencies.py
│   └── routes.py
│
├── users/
│   ├── routes.py
│   ├── service.py
│   └── schemas.py
│
├── emails/
│   ├── service.py
│   └── templates/
│
├── security/
│   └── permissions.py
│
├── migrations/
│
└── tests/
```

---

# API Implementation Order

## Step 1

### POST /register

* Validate email
* Hash password
* Store user
* Send verification email

---

## Step 2

### GET /verify-email

* Verify account

---

## Step 3

### POST /login

* Validate credentials
* Generate Access Token
* Generate Refresh Token

---

## Step 4

### GET /profile

* Protected endpoint
* Requires JWT

---

## Step 5

### POST /refresh-token

* Generate new access token

---

## Step 6

### POST /change-password

* Verify old password
* Update password

---

## Step 7

### POST /forgot-password

* Generate reset token
* Send email

---

## Step 8

### POST /reset-password

* Validate reset token
* Set new password

---

## Step 9

### POST /logout

* Invalidate refresh token

---

## Step 10

### RBAC

* Admin-only endpoints
* User permissions
* Super Admin permissions

---

# Suggested Timeline

## Week 1

* FastAPI Fundamentals
* PostgreSQL
* SQLAlchemy
* Pydantic

## Week 2

* Password Hashing
* JWT
* Dependency Injection
* Protected APIs

## Week 3

* Registration
* Login
* Profile APIs
* Refresh Tokens

## Week 4

* Email Verification
* Forgot Password
* Reset Password
* Logout

## Week 5

* RBAC
* Security Hardening
* Testing

---

# Final Architecture

```text
Frontend
     ↓
FastAPI
     ↓
Authentication Layer
     ↓
Authorization Layer
     ↓
Business Logic
     ↓
PostgreSQL
```

## Authentication Components

* Password Hashing
* JWT Access Tokens
* Refresh Tokens
* Email Verification
* Password Reset
* Role-Based Authorization
* Security Controls

---

# Final Deliverables

By the end of this roadmap, you should have:

✅ User Registration

✅ Login

✅ Logout

✅ JWT Authentication

✅ Refresh Tokens

✅ Email Verification

✅ Forgot Password

✅ Reset Password

✅ Change Password

✅ Role-Based Authorization

✅ Protected Routes

✅ PostgreSQL Integration

✅ Production-Ready Security Practices
