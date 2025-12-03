"""FastAPI application entry point."""
# Auto-sync feature enabled
# Zephyr v0.5.0 - AI Productivity Platform

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.routers import health, tasks, meetings, journals, ai, google_auth, google_sync, auth, usage, projects, custom_plan

logger = logging.getLogger(__name__)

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


# Global exception handler to ensure CORS headers are always present
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Handle uncaught exceptions with proper CORS headers."""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)

    # Get the origin from the request
    origin = request.headers.get("origin", "")

    # Build response with CORS headers
    response = JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {str(exc)}"},
    )

    # Add CORS headers if origin is allowed
    if origin in settings.cors_origins_list:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"

    return response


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
app.include_router(custom_plan.router, prefix="/api/v1", tags=["Custom Plan Builder"])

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
