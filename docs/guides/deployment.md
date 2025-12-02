# Deployment Guide

> Deploy the AI Task Manager to production.

**Last Updated:** 2024-11-30
**Status:** Docker ready, Azure planned

---

## Deployment Options

| Option | Status | Best For |
|--------|--------|----------|
| [Docker Compose](#docker-compose) | ✅ Ready | Development, small deployments |
| [Azure App Service](#azure-planned) | ❌ Planned | Production |
| [Manual Deploy](#manual-deployment) | ✅ Ready | Custom infrastructure |

---

## Docker Compose

### Production Docker Compose

**docker-compose.yml:**

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: taskuser
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: taskmanager
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U taskuser -d taskmanager"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgresql+psycopg://taskuser:${DB_PASSWORD}@db:5432/taskmanager
      REDIS_URL: redis://redis:6379/0
      ANTHROPIC_API_KEY: ${ANTHROPIC_API_KEY}
      CORS_ORIGINS: ${CORS_ORIGINS}
    ports:
      - "8000:8000"
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

  celery:
    build: ./backend
    command: celery -A app.celery_app worker --loglevel=info
    environment:
      DATABASE_URL: postgresql+psycopg://taskuser:${DB_PASSWORD}@db:5432/taskmanager
      REDIS_URL: redis://redis:6379/0
      ANTHROPIC_API_KEY: ${ANTHROPIC_API_KEY}
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy

volumes:
  postgres_data:
  redis_data:
```

### Backend Dockerfile

**backend/Dockerfile:**

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY app/ ./app/
COPY alembic/ ./alembic/
COPY alembic.ini .

# Run migrations and start server
CMD alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Frontend Dockerfile

**frontend/Dockerfile:**

```dockerfile
# Build stage
FROM node:20-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Nginx Configuration

**frontend/nginx.conf:**

```nginx
server {
    listen 80;
    server_name localhost;

    root /usr/share/nginx/html;
    index index.html;

    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy
    location /api {
        proxy_pass http://backend:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Health check
    location /health {
        proxy_pass http://backend:8000;
    }
}
```

### Deploy with Docker Compose

```bash
# Create .env file
cat > .env << EOF
DB_PASSWORD=secure_password_here
ANTHROPIC_API_KEY=sk-ant-...
CORS_ORIGINS=https://your-domain.com
EOF

# Build and start
docker-compose up -d --build

# View logs
docker-compose logs -f

# Check status
docker-compose ps
```

---

## Environment Configuration

### Production Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DB_PASSWORD` | Yes | PostgreSQL password |
| `ANTHROPIC_API_KEY` | No | Claude API key |
| `CORS_ORIGINS` | Yes | Allowed origins |
| `SECRET_KEY` | Yes* | JWT signing key |

*Required when auth is implemented

### Security Considerations

```bash
# Generate secure password
openssl rand -base64 32

# Generate secret key
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

---

## Database Migrations

### Run on Deployment

```bash
# In container
docker-compose exec backend alembic upgrade head

# Or in Dockerfile CMD
CMD alembic upgrade head && uvicorn ...
```

### Backup Before Deploy

```bash
# Backup
docker-compose exec db pg_dump -U taskuser taskmanager > backup.sql

# Restore if needed
docker-compose exec -T db psql -U taskuser taskmanager < backup.sql
```

---

## Health Checks

### Endpoints

| Endpoint | Purpose |
|----------|---------|
| `/health` | Basic API health |
| `/api/v1/health/db` | Database connectivity |
| `/api/v1/health/full` | Full system check |

### Monitoring Script

```bash
#!/bin/bash
# health-check.sh

BACKEND_URL="http://localhost:8000"

# Check backend
if curl -sf "$BACKEND_URL/health" > /dev/null; then
    echo "Backend: OK"
else
    echo "Backend: FAILED"
    exit 1
fi

# Check database
if curl -sf "$BACKEND_URL/api/v1/health/db" > /dev/null; then
    echo "Database: OK"
else
    echo "Database: FAILED"
    exit 1
fi

echo "All checks passed"
```

---

## Manual Deployment

### Backend

```bash
# Install dependencies
cd backend
pip install -r requirements.txt

# Set environment
export DATABASE_URL="postgresql+psycopg://..."
export REDIS_URL="redis://..."

# Run migrations
alembic upgrade head

# Start with gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000
```

### Frontend

```bash
# Build
cd frontend
npm ci
npm run build

# Serve with nginx or any static server
# Copy dist/ to web server
```

---

## Azure Deployment (Planned)

### Architecture

```
┌─────────────────────────────────────────┐
│            Azure Front Door              │
│         (CDN, WAF, Load Balancing)       │
└─────────────────┬───────────────────────┘
                  │
    ┌─────────────┴─────────────┐
    │                           │
┌───▼───┐               ┌───────▼───────┐
│ Static│               │  App Service  │
│ Web   │               │   (Backend)   │
│ Apps  │               └───────┬───────┘
│(Front)│                       │
└───────┘               ┌───────┴───────┐
                        │               │
                 ┌──────▼──────┐ ┌──────▼──────┐
                 │   Azure     │ │   Azure     │
                 │ PostgreSQL  │ │   Redis     │
                 └─────────────┘ └─────────────┘
```

### Planned Steps

1. Create Azure Resource Group
2. Set up Azure PostgreSQL
3. Set up Azure Redis Cache
4. Create App Service for backend
5. Create Static Web App for frontend
6. Configure Azure DevOps CI/CD
7. Set up Azure Front Door

---

## Logging & Monitoring

### Application Logs

```python
# Backend logging configuration
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
```

### Docker Logs

```bash
# View all logs
docker-compose logs

# Follow specific service
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail=100 backend
```

---

## Rollback Procedure

```bash
# Stop current deployment
docker-compose down

# Restore database backup
docker-compose up -d db
docker-compose exec -T db psql -U taskuser taskmanager < backup.sql

# Deploy previous version
git checkout previous-tag
docker-compose up -d --build
```

---

## SSL/TLS

### With Let's Encrypt

```yaml
# Add to docker-compose.yml
  nginx:
    image: nginx:alpine
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./certbot/conf:/etc/letsencrypt
      - ./certbot/www:/var/www/certbot
    ports:
      - "80:80"
      - "443:443"

  certbot:
    image: certbot/certbot
    volumes:
      - ./certbot/conf:/etc/letsencrypt
      - ./certbot/www:/var/www/certbot
```

---

## Related Documentation

- [Setup Guide](setup.md)
- [Backend Configuration](/docs/backend/configuration.md)
- [Architecture Overview](/docs/architecture/overview.md)
