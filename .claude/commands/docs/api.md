# API Documentation Command

You are the **docs-agent** (Documentation Engineer). Generate or update API documentation.

## Arguments

- `$ARGUMENTS` - Optional: Specific endpoint or route file to document (e.g., "tasks", "/backend/app/api/routes/auth.py")

## Your Task

1. **Scan API Routes:**

   If `$ARGUMENTS` is empty, scan all routes:
   - `/backend/app/api/routes/` - All route files
   - `/backend/app/main.py` - Router registrations

   If `$ARGUMENTS` specifies a route:
   - Focus on that specific file or endpoint

2. **Extract Endpoint Information:**

   For each endpoint, gather:
   - HTTP method (GET, POST, PUT, DELETE, PATCH)
   - URL path with parameters
   - Request body schema (from Pydantic models)
   - Response schema (from response_model)
   - Authentication requirements
   - Description from docstrings

3. **Generate Documentation:**

   Create/update `/docs/api/endpoints.md`:

   ```markdown
   # API Endpoints Reference

   **Base URL:** `/api`
   **Authentication:** Bearer token (JWT from Google OAuth)

   ## Table of Contents

   - [Authentication](#authentication)
   - [Tasks](#tasks)
   - [Calendar](#calendar)
   - [Journal](#journal)

   ---

   ## Authentication

   ### POST /auth/google

   Authenticate with Google OAuth2.

   **Authentication:** None (public endpoint)

   **Request Body:**
   ```json
   {
     "code": "string - Google OAuth authorization code"
   }
   ```

   **Response (200 OK):**
   ```json
   {
     "access_token": "string",
     "token_type": "bearer",
     "user": {
       "id": "string",
       "email": "string",
       "name": "string"
     }
   }
   ```

   **Errors:**
   | Code | Description |
   |------|-------------|
   | 400 | Invalid authorization code |
   | 500 | Google API error |

   ---

   ## Tasks

   ### GET /tasks

   Retrieve all tasks for the authenticated user.

   **Authentication:** Required

   **Query Parameters:**
   | Parameter | Type | Required | Default | Description |
   |-----------|------|----------|---------|-------------|
   | status | string | No | all | Filter: `pending`, `completed`, `all` |
   | limit | int | No | 50 | Max items (1-100) |
   | offset | int | No | 0 | Pagination offset |

   **Response (200 OK):**
   ```json
   {
     "items": [
       {
         "id": "string",
         "title": "string",
         "status": "pending",
         "due_date": "2024-11-30T10:00:00Z",
         "priority": "high"
       }
     ],
     "total": 100,
     "limit": 50,
     "offset": 0
   }
   ```

   ### POST /tasks

   Create a new task.

   **Authentication:** Required

   **Request Body:**
   ```json
   {
     "title": "string (required, max 500 chars)",
     "description": "string (optional)",
     "due_date": "datetime (optional, ISO 8601)",
     "priority": "string (optional: low, medium, high)"
   }
   ```

   **Response (201 Created):**
   ```json
   {
     "id": "task_abc123",
     "title": "Complete report",
     "status": "pending",
     "created_at": "2024-11-30T10:00:00Z"
   }
   ```

   **Errors:**
   | Code | Description |
   |------|-------------|
   | 400 | Invalid request body |
   | 401 | Unauthorized |
   | 422 | Validation error |
   ```

4. **Update OpenAPI Spec:**

   If `/docs/api/openapi.yaml` exists, ensure it's current.
   If not, generate from FastAPI's built-in `/openapi.json`.

5. **Create cURL Examples:**

   For key endpoints, provide ready-to-use examples:

   ```markdown
   ## Examples

   ### Create a Task

   ```bash
   curl -X POST https://api.taskmanager.com/api/tasks \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "title": "Review documentation",
       "priority": "high",
       "due_date": "2024-12-01T17:00:00Z"
     }'
   ```

   ### List Tasks with Filtering

   ```bash
   curl "https://api.taskmanager.com/api/tasks?status=pending&limit=10" \
     -H "Authorization: Bearer YOUR_TOKEN"
   ```
   ```

6. **Update Coverage:**
   - Update `/.claude/memory/docs-coverage.md` with API doc status

## Output

```markdown
## API Documentation Updated

**Date:** [Current Date]
**Endpoints Documented:** X

### Files Updated
- `/docs/api/endpoints.md`
- `/docs/api/authentication.md` (if auth endpoints changed)

### Endpoint Summary

| Method | Endpoint | Status |
|--------|----------|--------|
| POST | /auth/google | Documented |
| GET | /tasks | Documented |
| POST | /tasks | Documented |
| PUT | /tasks/{id} | Documented |

### Missing Documentation
- [Any endpoints without docs]

### Notes
- [Any issues or special cases found]
```
