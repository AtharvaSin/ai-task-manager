"""Tests for main application endpoints."""


def test_root_endpoint(client_no_db):
    """Test the root endpoint returns welcome message."""
    response = client_no_db.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "message" in data
    assert "AI Task Manager" in data["message"]
    assert data["version"] == "0.1.0"


def test_health_check(client_no_db):
    """Test the health check endpoint."""
    response = client_no_db.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "timestamp" in data


def test_health_check_api_v1(client_no_db):
    """Test the API v1 health check endpoint."""
    response = client_no_db.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"


def test_docs_available_in_dev(client_no_db):
    """Test that docs are available in development mode."""
    response = client_no_db.get("/docs")
    # Should return 200 (docs page) or redirect
    assert response.status_code in [200, 307]
