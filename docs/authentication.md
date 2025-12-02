# Authentication System

> User authentication implementation using JWT tokens with refresh token pattern

**Version:** v0.4.0
**Status:** In Progress
**Last Updated:** 2025-12-01

---

## Overview

The AI Task Manager uses JWT (JSON Web Token) based authentication with a refresh token pattern to provide secure, stateless user authentication. This system enables multi-user support while maintaining horizontal scalability.

### Key Features

- Email/password based registration and login
- JWT access tokens (30 minute expiry)
- JWT refresh tokens (7 day expiry)
- Secure password hashing with bcrypt
- User-scoped data access
- Protected routes and API endpoints
- Automatic token refresh handling

---

## Architecture

### Authentication Flow

```
┌─────────┐                 ┌─────────┐                 ┌──────────┐
│ Client  │                 │ Backend │                 │ Database │
└────┬────┘                 └────┬────┘                 └────┬─────┘
     │                           │                           │
     │  POST /auth/register      │                           │
     │ ─────────────────────────>│                           │
     │                           │  Hash password (bcrypt)   │
     │                           │ ──────────────────────────>
     │                           │                           │
     │                           │  Create user record       │
     │                           │ ──────────────────────────>
     │                           │                           │
     │                           │  Generate JWT tokens      │
     │                           │<─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─│
     │<─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─│                           │
     │  { access_token,          │                           │
     │    refresh_token,         │                           │
     │    user }                 │                           │
     │                           │                           │
     │  Store tokens             │                           │
     │  in localStorage          │                           │
     │                           │                           │
     │  GET /api/v1/tasks        │                           │
     │  Authorization: Bearer    │                           │
     │ ─────────────────────────>│                           │
     │                           │  Verify JWT token         │
     │                           │  Extract user_id          │
     │                           │                           │
     │                           │  Query user's tasks       │
     │                           │ ──────────────────────────>
     │                           │<─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─│
     │<─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─│                           │
     │  { tasks: [...] }         │                           │
     │                           │                           │
```

### Token Lifecycle

1. **Registration/Login**: User receives access token + refresh token
2. **API Requests**: Client includes access token in Authorization header
3. **Token Expiry**: Access token expires after 30 minutes
4. **Refresh**: Client uses refresh token to obtain new access token
5. **Logout**: Client discards tokens (relies on expiry for security)

---

## API Endpoints

### POST /api/v1/auth/register

Register a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123",
  "full_name": "John Doe"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe",
    "is_active": true,
    "created_at": "2025-12-01T10:00:00Z",
    "updated_at": "2025-12-01T10:00:00Z"
  }
}
```

**Validation:**
- Email must be valid format
- Password must be at least 8 characters
- Full name is required

---

### POST /api/v1/auth/login

Authenticate an existing user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe",
    "is_active": true,
    "created_at": "2025-12-01T10:00:00Z",
    "updated_at": "2025-12-01T10:00:00Z"
  }
}
```

**Errors:**
- 401: Invalid credentials
- 400: Validation error

---

### POST /api/v1/auth/refresh

Refresh an expired access token.

**Request:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

**Notes:**
- Both tokens are rotated for security
- Old refresh token becomes invalid

---

### GET /api/v1/auth/me

Get current authenticated user profile.

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "full_name": "John Doe",
  "is_active": true,
  "created_at": "2025-12-01T10:00:00Z",
  "updated_at": "2025-12-01T10:00:00Z"
}
```

---

### PUT /api/v1/auth/me

Update current user profile.

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Request:**
```json
{
  "full_name": "Jane Doe",
  "email": "jane@example.com"
}
```

**Response:**
```json
{
  "id": "uuid",
  "email": "jane@example.com",
  "full_name": "Jane Doe",
  "is_active": true,
  "created_at": "2025-12-01T10:00:00Z",
  "updated_at": "2025-12-01T12:00:00Z"
}
```

---

## Frontend Integration

### AuthContext

The `AuthContext` provides global authentication state management.

**Location:** `frontend/src/contexts/AuthContext.tsx`

**Usage:**
```typescript
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user, login, logout, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return <div>Welcome, {user?.full_name}!</div>;
}
```

**API:**
- `user`: Current user object or null
- `isAuthenticated`: Boolean authentication status
- `login(email, password)`: Login function
- `register(email, password, fullName)`: Registration function
- `logout()`: Logout function
- `updateProfile(data)`: Update user profile

---

### Protected Routes

Use the `ProtectedRoute` component to require authentication.

**Location:** `frontend/src/components/ProtectedRoute.tsx`

**Usage:**
```typescript
import { ProtectedRoute } from '@/components/ProtectedRoute';

<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <DashboardPage />
    </ProtectedRoute>
  }
/>
```

**Behavior:**
- Redirects to `/login` if not authenticated
- Preserves intended destination for post-login redirect
- Automatically handles token validation

---

### Auth Service

Low-level API client for authentication operations.

**Location:** `frontend/src/services/authService.ts`

**Usage:**
```typescript
import { authService } from '@/services/authService';

// Register
const response = await authService.register({
  email: 'user@example.com',
  password: 'password123',
  full_name: 'John Doe'
});

// Login
const response = await authService.login({
  email: 'user@example.com',
  password: 'password123'
});

// Refresh token
const response = await authService.refresh(refreshToken);

// Get current user
const user = await authService.getCurrentUser();
```

---

## Security Considerations

### Password Security

- **Hashing:** bcrypt with automatic salt generation
- **Minimum Length:** 8 characters
- **Storage:** Only hashed passwords stored in database
- **Never Logged:** Passwords never logged or exposed in responses

### Token Security

#### Access Tokens
- **Expiry:** 30 minutes
- **Purpose:** Short-lived for API authentication
- **Storage:** localStorage (client-side)
- **Transmission:** Authorization header only

#### Refresh Tokens
- **Expiry:** 7 days
- **Purpose:** Obtain new access tokens
- **Rotation:** New refresh token issued on each refresh
- **Storage:** localStorage (client-side)

#### Security Risks

| Risk | Mitigation |
|------|-----------|
| XSS Attacks | Sanitize all user input, use Content Security Policy |
| Token Theft | Short expiry times, HTTPS only, token rotation |
| CSRF | Not applicable (no cookies), validate token on each request |
| Brute Force | Rate limiting (planned), account lockout (future) |

**Note:** localStorage is vulnerable to XSS attacks. Future enhancement: Consider HttpOnly cookies for better security.

---

## Database Schema

### Users Table

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
```

### User Relationships

All entities are scoped to users via `user_id` foreign key:

- `tasks.user_id` → `users.id`
- `meetings.user_id` → `users.id`
- `journals.user_id` → `users.id`
- `google_credentials.user_id` → `users.id`

**Migration Status:** Pending (v0.4.0)

---

## Backend Implementation

### Security Utilities

**Location:** `backend/app/core/security.py`

**Functions:**
```python
# Password hashing
def hash_password(password: str) -> str
def verify_password(plain_password: str, hashed_password: str) -> bool

# JWT token generation
def create_access_token(data: dict, expires_delta: timedelta = None) -> str
def create_refresh_token(data: dict) -> str

# Token verification
def verify_token(token: str) -> dict
```

### Authentication Dependencies

**Location:** `backend/app/core/deps.py`

**Usage:**
```python
from app.core.deps import get_current_user
from app.models.user import User

@router.get("/protected-endpoint")
async def protected_route(
    current_user: User = Depends(get_current_user)
):
    # current_user is automatically injected
    return {"message": f"Hello {current_user.full_name}"}
```

### User Model

**Location:** `backend/app/models/user.py`

**Fields:**
- `id`: UUID (primary key)
- `email`: String (unique, indexed)
- `hashed_password`: String (bcrypt hash)
- `full_name`: String
- `is_active`: Boolean
- `created_at`: DateTime
- `updated_at`: DateTime

**Relationships:**
- `tasks`: One-to-many
- `meetings`: One-to-many
- `journals`: One-to-many
- `google_credentials`: One-to-many

---

## Testing

### Manual Testing

1. **Registration:**
   ```bash
   curl -X POST http://localhost:8000/api/v1/auth/register \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"test1234","full_name":"Test User"}'
   ```

2. **Login:**
   ```bash
   curl -X POST http://localhost:8000/api/v1/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"test1234"}'
   ```

3. **Get Profile:**
   ```bash
   curl http://localhost:8000/api/v1/auth/me \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
   ```

4. **Refresh Token:**
   ```bash
   curl -X POST http://localhost:8000/api/v1/auth/refresh \
     -H "Content-Type: application/json" \
     -d '{"refresh_token":"YOUR_REFRESH_TOKEN"}'
   ```

### Automated Testing

**Test Coverage Needed:**
- [ ] User registration validation
- [ ] Login with valid/invalid credentials
- [ ] Token refresh flow
- [ ] Protected endpoint access
- [ ] Token expiry handling
- [ ] Password hashing verification

---

## Migration Guide

### Adding Authentication to Existing Data

1. **Create default user:**
   ```sql
   INSERT INTO users (email, hashed_password, full_name)
   VALUES ('default@system.local', 'hashed_password_here', 'System User');
   ```

2. **Update existing data:**
   ```sql
   UPDATE tasks SET user_id = (SELECT id FROM users WHERE email = 'default@system.local');
   UPDATE meetings SET user_id = (SELECT id FROM users WHERE email = 'default@system.local');
   UPDATE journals SET user_id = (SELECT id FROM users WHERE email = 'default@system.local');
   ```

3. **Add foreign key constraints:**
   ```sql
   ALTER TABLE tasks ADD CONSTRAINT fk_tasks_user
     FOREIGN KEY (user_id) REFERENCES users(id);
   ALTER TABLE meetings ADD CONSTRAINT fk_meetings_user
     FOREIGN KEY (user_id) REFERENCES users(id);
   ALTER TABLE journals ADD CONSTRAINT fk_journals_user
     FOREIGN KEY (user_id) REFERENCES users(id);
   ```

---

## Future Enhancements

### Planned Features

- [ ] Email verification
- [ ] Password reset flow (forgot password)
- [ ] Two-factor authentication (2FA)
- [ ] Social login (Google OAuth)
- [ ] Session management (track active sessions)
- [ ] Account deletion
- [ ] Rate limiting per user
- [ ] Audit logging

### Security Improvements

- [ ] HttpOnly cookies instead of localStorage
- [ ] Token blacklisting for logout
- [ ] Refresh token rotation with family tracking
- [ ] Account lockout after failed attempts
- [ ] Password strength requirements
- [ ] Security headers (CSP, HSTS)
- [ ] CAPTCHA for registration/login

---

## Troubleshooting

### Common Issues

**Issue:** "Token has expired"
**Solution:** Use refresh token to obtain new access token

**Issue:** "Invalid token"
**Solution:** Ensure token is properly formatted in Authorization header: `Bearer <token>`

**Issue:** "User not found"
**Solution:** Check if user exists in database, verify email is correct

**Issue:** "Unauthorized" on protected route
**Solution:** Verify access token is valid and not expired

### Debug Mode

Enable authentication debugging in backend:

```python
# backend/app/core/config.py
DEBUG_AUTH = True  # Logs token validation details
```

---

## Architecture Decision

See [ADR-012: JWT Authentication with Refresh Tokens](../.claude/memory/decisions.md#adr-012-jwt-authentication-with-refresh-tokens) for detailed rationale and alternatives considered.

---

## References

- [JWT.io](https://jwt.io/) - JWT specification and debugger
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [bcrypt](https://github.com/pyca/bcrypt) - Password hashing library
- [FastAPI Security](https://fastapi.tiangolo.com/tutorial/security/) - FastAPI security documentation
