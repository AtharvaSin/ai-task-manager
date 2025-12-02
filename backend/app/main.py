"""FastAPI application entry point."""
# Auto-sync feature enabled
# Zephyr v0.5.0 - AI Productivity Platform

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import health, tasks, meetings, journals, ai, google_auth, google_sync, auth, usage, projects

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events."""
    # Startup
    print(f"Starting {settings.app_name} in {settings.environment} mode")
    yield
    # Shutdown
    print(f"Shutting down {settings.app_name}")


# Create FastAPI application
app = FastAPI(
    title="Zephyr",
    description="Zephyr - AI-powered productivity platform. Move with the wind.",
    version="0.5.0",
    lifespan=lifespan,
    docs_url="/docs" if settings.is_development else None,
    redoc_url="/redoc" if settings.is_development else None,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router, tags=["Health"])
app.include_router(health.router, prefix="/api/v1", tags=["Health"])

# Authentication routes
app.include_router(auth.router, prefix="/api/v1", tags=["Authentication"])

# API v1 routes
app.include_router(tasks.router, prefix="/api/v1", tags=["Tasks"])
app.include_router(meetings.router, prefix="/api/v1", tags=["Meetings"])
app.include_router(journals.router, prefix="/api/v1", tags=["Journals"])
app.include_router(projects.router, prefix="/api/v1", tags=["Projects"])
app.include_router(ai.router, prefix="/api/v1", tags=["AI"])

# Google Integration routes
app.include_router(google_auth.router, prefix="/api/v1", tags=["Google Authentication"])
app.include_router(google_sync.router, prefix="/api/v1", tags=["Google Sync"])

# Usage tracking routes (freemium)
app.include_router(usage.router, prefix="/api/v1", tags=["Usage"])


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "Welcome to Zephyr - AI Productivity Platform",
        "tagline": "Move with the wind",
        "version": "0.5.0",
        "docs": "/docs" if settings.is_development else None,
    }
