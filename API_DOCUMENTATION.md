# API Documentation

## Base URL
- Development: `http://localhost:8000`
- Production: `https://your-domain.com`

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

## Response Format

### Success Response
```json
{
  "status": 200,
  "data": { ... }
}
```

### Error Response
```json
{
  "detail": "Error message here"
}
```

---

## Auth Endpoints

### Register User
**POST** `/api/auth/register`

Request:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

Response (200):
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user",
  "created_at": "2024-03-01T10:00:00Z"
}
```

### Login User
**POST** `/api/auth/login`

Request:
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

Response (200):
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "created_at": "2024-03-01T10:00:00Z"
  }
}
```

---

## User Endpoints

### Get Current User
**GET** `/api/users/me`

Headers:
```
Authorization: Bearer <access_token>
```

Response (200):
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user",
  "created_at": "2024-03-01T10:00:00Z"
}
```

### Create Request
**POST** `/api/users/requests`

Headers:
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

Request:
```json
{
  "type": "training"
}
```

`type` can be: `"training"` or `"job_assistance"`

Response (200):
```json
{
  "id": 1,
  "user_id": 1,
  "type": "training",
  "status": "pending",
  "created_at": "2024-03-01T10:00:00Z",
  "updated_at": "2024-03-01T10:00:00Z"
}
```

Errors:
- 400: User already has a pending request
- 401: Unauthorized

### Get User Requests
**GET** `/api/users/requests`

Headers:
```
Authorization: Bearer <access_token>
```

Response (200):
```json
[
  {
    "id": 1,
    "user_id": 1,
    "type": "training",
    "status": "pending",
    "created_at": "2024-03-01T10:00:00Z",
    "updated_at": "2024-03-01T10:00:00Z",
    "meeting": null
  },
  {
    "id": 2,
    "user_id": 1,
    "type": "job_assistance",
    "status": "approved",
    "created_at": "2024-03-02T10:00:00Z",
    "updated_at": "2024-03-02T11:00:00Z",
    "meeting": {
      "id": 1,
      "request_id": 2,
      "meeting_link": "https://meeting.example.com/room/abc123def456",
      "scheduled_time": null,
      "created_at": "2024-03-02T11:00:00Z"
    }
  }
]
```

### Get Request Details
**GET** `/api/users/requests/{request_id}`

Headers:
```
Authorization: Bearer <access_token>
```

Response (200):
```json
{
  "id": 1,
  "user_id": 1,
  "type": "training",
  "status": "pending",
  "created_at": "2024-03-01T10:00:00Z",
  "updated_at": "2024-03-01T10:00:00Z",
  "meeting": null
}
```

---

## Admin Endpoints

All admin endpoints require `role: "admin"` in JWT token.

### Get All Users
**GET** `/api/admin/users`

Headers:
```
Authorization: Bearer <admin_access_token>
```

Response (200):
```json
[
  {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "created_at": "2024-03-01T10:00:00Z"
  },
  {
    "id": 2,
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "user",
    "created_at": "2024-03-02T10:00:00Z"
  }
]
```

### Get All Requests
**GET** `/api/admin/requests`

Query Parameters (Optional):
- `status_filter`: Filter by status (`pending`, `approved`, `rejected`)

Headers:
```
Authorization: Bearer <admin_access_token>
```

Example:
```
GET /api/admin/requests?status_filter=pending
```

Response (200):
```json
[
  {
    "id": 1,
    "user_id": 1,
    "type": "training",
    "status": "pending",
    "created_at": "2024-03-01T10:00:00Z",
    "updated_at": "2024-03-01T10:00:00Z",
    "meeting": null
  }
]
```

### Get Request Details
**GET** `/api/admin/requests/{request_id}`

Headers:
```
Authorization: Bearer <admin_access_token>
```

Response (200):
```json
{
  "id": 1,
  "user_id": 1,
  "type": "training",
  "status": "pending",
  "created_at": "2024-03-01T10:00:00Z",
  "updated_at": "2024-03-01T10:00:00Z",
  "meeting": null
}
```

### Update Request Status
**PATCH** `/api/admin/requests/{request_id}`

Headers:
```
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

Request:
```json
{
  "status": "approved"
}
```

`status` can be: `"pending"`, `"approved"`, or `"rejected"`

Response (200):
```json
{
  "id": 1,
  "user_id": 1,
  "type": "training",
  "status": "approved",
  "created_at": "2024-03-01T10:00:00Z",
  "updated_at": "2024-03-01T11:00:00Z",
  "meeting": {
    "id": 1,
    "request_id": 1,
    "meeting_link": "https://meeting.example.com/room/abc123def456",
    "scheduled_time": null,
    "created_at": "2024-03-01T11:00:00Z"
  }
}
```

---

## Error Codes

| Code | Message | Cause |
|------|---------|-------|
| 400 | Bad Request | Invalid request data |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 422 | Unprocessable Entity | Validation error |
| 500 | Internal Server Error | Server error |

---

## Rate Limiting

No rate limiting currently implemented. Consider adding for production:

- 100 requests per minute per IP
- 10 requests per second per user

---

## Pagination

Not currently implemented. Consider adding for large datasets:

```
GET /api/admin/requests?page=1&page_size=20
```

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get Current User
```bash
curl -X GET http://localhost:8000/api/users/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Create Request
```bash
curl -X POST http://localhost:8000/api/users/requests \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "training"
  }'
```

### Get All Requests (Admin)
```bash
curl -X GET "http://localhost:8000/api/admin/requests?status_filter=pending" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Approve Request (Admin)
```bash
curl -X PATCH http://localhost:8000/api/admin/requests/1 \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "approved"
  }'
```

---

## Interactive API Documentation

Access Swagger UI at: `http://localhost:8000/docs`
Access ReDoc at: `http://localhost:8000/redoc`
