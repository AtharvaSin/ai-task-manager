# Phase 4: Production Readiness

> Detailed implementation plan for production deployment.

**Last Updated:** 2024-11-30
**Target Version:** v0.4.0

---

## Overview

Prepare the AI Task Manager for production deployment with authentication, security hardening, Azure infrastructure, and monitoring.

---

## Authentication System

### User Model

```python
# app/models/user.py

from sqlalchemy import Column, String, Boolean, DateTime
from sqlalchemy.sql import func
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

    # Relationships
    tasks = relationship("Task", back_populates="owner")
    meetings = relationship("Meeting", back_populates="owner")
    journals = relationship("Journal", back_populates="owner")

    @staticmethod
    def hash_password(password: str) -> str:
        return pwd_context.hash(password)

    def verify_password(self, password: str) -> bool:
        return pwd_context.verify(password, self.hashed_password)
```

### JWT Authentication

```python
# app/core/security.py

from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
REFRESH_TOKEN_EXPIRE_DAYS = 7

def create_access_token(data: dict) -> str:
    """Create JWT access token."""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire, "type": "access"})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def create_refresh_token(data: dict) -> str:
    """Create JWT refresh token."""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str) -> dict:
    """Decode and validate JWT token."""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        raise InvalidTokenError("Invalid token")
```

### Auth Dependencies

```python
# app/core/deps.py

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> User:
    """Get current authenticated user."""
    try:
        payload = decode_token(token)
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(401, "Invalid token")
    except InvalidTokenError:
        raise HTTPException(401, "Invalid token")

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(401, "User not found")

    if not user.is_active:
        raise HTTPException(401, "User is inactive")

    return user

async def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    """Verify user is active."""
    if not current_user.is_active:
        raise HTTPException(400, "Inactive user")
    return current_user
```

### Auth Endpoints

```python
# app/routers/auth.py

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=UserResponse)
async def register(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):
    """Register new user."""
    # Check if email exists
    if db.query(User).filter(User.email == user_data.email).first():
        raise HTTPException(400, "Email already registered")

    # Create user
    user = User(
        email=user_data.email,
        hashed_password=User.hash_password(user_data.password),
        full_name=user_data.full_name
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return user

@router.post("/login", response_model=TokenResponse)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """Authenticate user and return tokens."""
    user = db.query(User).filter(User.email == form_data.username).first()

    if not user or not user.verify_password(form_data.password):
        raise HTTPException(401, "Incorrect email or password")

    if not user.is_active:
        raise HTTPException(401, "User is inactive")

    return {
        "access_token": create_access_token({"sub": user.id}),
        "refresh_token": create_refresh_token({"sub": user.id}),
        "token_type": "bearer"
    }

@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(
    refresh_token: str,
    db: Session = Depends(get_db)
):
    """Refresh access token."""
    try:
        payload = decode_token(refresh_token)
        if payload.get("type") != "refresh":
            raise HTTPException(401, "Invalid token type")

        user_id = payload.get("sub")
        user = db.query(User).filter(User.id == user_id).first()

        if not user or not user.is_active:
            raise HTTPException(401, "User not found")

        return {
            "access_token": create_access_token({"sub": user.id}),
            "refresh_token": create_refresh_token({"sub": user.id}),
            "token_type": "bearer"
        }
    except InvalidTokenError:
        raise HTTPException(401, "Invalid refresh token")

@router.get("/me", response_model=UserResponse)
async def get_me(
    current_user: User = Depends(get_current_user)
):
    """Get current user profile."""
    return current_user
```

---

## Security Hardening

### Rate Limiting

```python
# app/middleware/rate_limit.py

from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

limiter = Limiter(key_func=get_remote_address)

# Apply to app
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Usage in routes
@router.post("/login")
@limiter.limit("5/minute")
async def login(request: Request, ...):
    pass
```

### Security Headers

```python
# app/middleware/security.py

from fastapi.middleware.trustedhost import TrustedHostMiddleware
from starlette.middleware.base import BaseHTTPMiddleware

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        response = await call_next(request)

        # Security headers
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Content-Security-Policy"] = "default-src 'self'"

        return response

# Apply
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["your-domain.com", "*.your-domain.com"]
)
```

### Input Validation

```python
# app/schemas/validators.py

from pydantic import validator, EmailStr
import re

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str

    @validator('password')
    def password_strength(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters')
        if not re.search(r'[A-Z]', v):
            raise ValueError('Password must contain uppercase letter')
        if not re.search(r'[a-z]', v):
            raise ValueError('Password must contain lowercase letter')
        if not re.search(r'\d', v):
            raise ValueError('Password must contain digit')
        return v

    @validator('full_name')
    def name_valid(cls, v):
        if len(v) < 2:
            raise ValueError('Name too short')
        if len(v) > 100:
            raise ValueError('Name too long')
        return v.strip()
```

### SQL Injection Prevention

```python
# Always use parameterized queries via SQLAlchemy ORM
# NEVER use raw SQL with string interpolation

# GOOD
tasks = db.query(Task).filter(Task.title == user_input).all()

# BAD - Never do this
# db.execute(f"SELECT * FROM tasks WHERE title = '{user_input}'")
```

---

## Azure Infrastructure

### Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Azure Front Door                          │
│                 (CDN, WAF, SSL Termination)                  │
└──────────────────────────┬──────────────────────────────────┘
                           │
           ┌───────────────┴───────────────┐
           │                               │
┌──────────▼──────────┐       ┌────────────▼────────────┐
│   Static Web Apps    │       │     App Service        │
│     (Frontend)       │       │      (Backend)         │
│   React + Vite       │       │   FastAPI + Gunicorn   │
└─────────────────────┘       └────────────┬────────────┘
                                           │
                    ┌──────────────────────┼──────────────────────┐
                    │                      │                      │
         ┌──────────▼──────────┐ ┌─────────▼─────────┐ ┌─────────▼─────────┐
         │  Azure PostgreSQL   │ │   Azure Redis     │ │  Azure Storage    │
         │   Flexible Server   │ │     Cache         │ │   (Blob/Files)    │
         └─────────────────────┘ └───────────────────┘ └───────────────────┘
```

### Resource Configuration

**Azure PostgreSQL:**
```yaml
Name: taskmanager-db
SKU: Burstable B1ms (1 vCore, 2 GB RAM)
Storage: 32 GB
Version: 15
High Availability: Disabled (dev), Zone-redundant (prod)
Backup: 7 days retention
```

**Azure Redis Cache:**
```yaml
Name: taskmanager-redis
SKU: Basic C0 (250 MB)
Version: 6.x
SSL: Required
```

**App Service:**
```yaml
Name: taskmanager-api
SKU: B1 (Basic)
Runtime: Python 3.11
Region: East US
Deployment: GitHub Actions
```

**Static Web Apps:**
```yaml
Name: taskmanager-frontend
SKU: Free
Source: GitHub
Build: Vite
```

### Terraform Configuration

```hcl
# main.tf

terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }
  }
}

provider "azurerm" {
  features {}
}

resource "azurerm_resource_group" "main" {
  name     = "taskmanager-rg"
  location = "East US"
}

resource "azurerm_postgresql_flexible_server" "main" {
  name                   = "taskmanager-db"
  resource_group_name    = azurerm_resource_group.main.name
  location               = azurerm_resource_group.main.location
  version                = "15"
  administrator_login    = var.db_admin_username
  administrator_password = var.db_admin_password
  sku_name               = "B_Standard_B1ms"
  storage_mb             = 32768

  zone = "1"
}

resource "azurerm_redis_cache" "main" {
  name                = "taskmanager-redis"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  capacity            = 0
  family              = "C"
  sku_name            = "Basic"
  minimum_tls_version = "1.2"
}

resource "azurerm_service_plan" "main" {
  name                = "taskmanager-plan"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  os_type             = "Linux"
  sku_name            = "B1"
}

resource "azurerm_linux_web_app" "main" {
  name                = "taskmanager-api"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  service_plan_id     = azurerm_service_plan.main.id

  site_config {
    application_stack {
      python_version = "3.11"
    }
  }

  app_settings = {
    "DATABASE_URL"      = "postgresql+psycopg://${var.db_admin_username}:${var.db_admin_password}@${azurerm_postgresql_flexible_server.main.fqdn}/taskmanager?sslmode=require"
    "REDIS_URL"         = "rediss://:${azurerm_redis_cache.main.primary_access_key}@${azurerm_redis_cache.main.hostname}:6380/0"
    "ANTHROPIC_API_KEY" = var.anthropic_api_key
    "SECRET_KEY"        = var.secret_key
  }
}
```

### GitHub Actions Deployment

```yaml
# .github/workflows/deploy.yml

name: Deploy to Azure

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'

      - name: Install dependencies
        run: |
          cd backend
          pip install -r requirements.txt

      - name: Run tests
        run: |
          cd backend
          pytest

      - name: Deploy to Azure App Service
        uses: azure/webapps-deploy@v3
        with:
          app-name: 'taskmanager-api'
          publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
          package: './backend'

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Build frontend
        run: |
          cd frontend
          npm ci
          npm run build

      - name: Deploy to Azure Static Web Apps
        uses: Azure/static-web-apps-deploy@v1
        with:
          azure_static_web_apps_api_token: ${{ secrets.AZURE_STATIC_WEB_APPS_API_TOKEN }}
          repo_token: ${{ secrets.GITHUB_TOKEN }}
          action: "upload"
          app_location: "/frontend"
          output_location: "dist"
```

---

## Monitoring & Observability

### Structured Logging

```python
# app/core/logging.py

import logging
import json
from datetime import datetime

class JSONFormatter(logging.Formatter):
    def format(self, record):
        log_record = {
            "timestamp": datetime.utcnow().isoformat(),
            "level": record.levelname,
            "message": record.getMessage(),
            "module": record.module,
            "function": record.funcName,
            "line": record.lineno,
        }

        if hasattr(record, 'request_id'):
            log_record["request_id"] = record.request_id

        if record.exc_info:
            log_record["exception"] = self.formatException(record.exc_info)

        return json.dumps(log_record)

# Configure logging
handler = logging.StreamHandler()
handler.setFormatter(JSONFormatter())
logging.root.addHandler(handler)
logging.root.setLevel(logging.INFO)
```

### Request ID Middleware

```python
# app/middleware/request_id.py

import uuid
from starlette.middleware.base import BaseHTTPMiddleware

class RequestIDMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
        request.state.request_id = request_id

        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id

        return response
```

### Health Checks

```python
# app/routers/health.py

@router.get("/health/live")
async def liveness():
    """Kubernetes liveness probe."""
    return {"status": "alive"}

@router.get("/health/ready")
async def readiness(db: Session = Depends(get_db)):
    """Kubernetes readiness probe."""
    try:
        db.execute(text("SELECT 1"))
        return {"status": "ready", "database": "connected"}
    except Exception as e:
        raise HTTPException(503, f"Not ready: {e}")

@router.get("/health/startup")
async def startup():
    """Kubernetes startup probe."""
    return {
        "status": "started",
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT
    }
```

### Application Insights (Azure)

```python
# app/core/telemetry.py

from opencensus.ext.azure.log_exporter import AzureLogHandler
from opencensus.ext.azure.trace_exporter import AzureExporter
from opencensus.trace.samplers import ProbabilitySampler
from opencensus.trace.tracer import Tracer

# Initialize
connection_string = os.getenv("APPLICATIONINSIGHTS_CONNECTION_STRING")

if connection_string:
    # Logging
    logger = logging.getLogger(__name__)
    logger.addHandler(AzureLogHandler(connection_string=connection_string))

    # Tracing
    tracer = Tracer(
        exporter=AzureExporter(connection_string=connection_string),
        sampler=ProbabilitySampler(1.0)
    )
```

---

## Production Checklist

### Security
- [ ] JWT authentication implemented
- [ ] Password hashing (bcrypt)
- [ ] Rate limiting configured
- [ ] Security headers middleware
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention verified
- [ ] XSS protection enabled
- [ ] CORS properly configured
- [ ] Secrets in environment variables
- [ ] SSL/TLS certificates

### Infrastructure
- [ ] Azure resources provisioned
- [ ] Database migrations automated
- [ ] Redis cache configured
- [ ] CI/CD pipeline working
- [ ] Domain configured
- [ ] CDN enabled

### Monitoring
- [ ] Structured logging
- [ ] Request ID tracking
- [ ] Health check endpoints
- [ ] Application Insights connected
- [ ] Alerting rules configured
- [ ] Error tracking (Sentry optional)

### Performance
- [ ] Database indexes created
- [ ] Query optimization complete
- [ ] Caching strategy implemented
- [ ] Connection pooling configured
- [ ] Load testing passed

### Documentation
- [ ] API documentation complete
- [ ] Deployment runbook
- [ ] Incident response plan
- [ ] User documentation

---

## Related Documentation

- [Feature Roadmap](features.md)
- [Deployment Guide](/docs/guides/deployment.md)
- [Architecture Overview](/docs/architecture/overview.md)
