# Database Schema

## Overview

The application uses PostgreSQL with SQLAlchemy ORM. All timestamps use UTC timezone.

## Tables

### users

Stores user account information.

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| id | SERIAL | PRIMARY KEY | Unique user identifier |
| name | VARCHAR(255) | NOT NULL | User's full name |
| email | VARCHAR(255) | NOT NULL, UNIQUE | User's email address |
| password | VARCHAR(255) | NOT NULL | Hashed password (bcrypt) |
| role | VARCHAR(20) | NOT NULL, DEFAULT='user' | User role: 'user' or 'admin' |
| created_at | TIMESTAMP | NOT NULL, DEFAULT=NOW() | Account creation timestamp |

**Indexes:**
- PRIMARY KEY on `id`
- UNIQUE on `email`

**Sample Data:**
```sql
INSERT INTO users (name, email, password, role, created_at)
VALUES ('John Doe', 'john@example.com', '$2b$12$...', 'user', NOW());
```

---

### requests

Stores training/job assistance requests from users.

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| id | SERIAL | PRIMARY KEY | Unique request identifier |
| user_id | INTEGER | NOT NULL, FK(users.id) | User who made the request |
| type | VARCHAR(50) | NOT NULL | Request type: 'training' or 'job_assistance' |
| status | VARCHAR(20) | NOT NULL, DEFAULT='pending' | Status: 'pending', 'approved', or 'rejected' |
| created_at | TIMESTAMP | NOT NULL, DEFAULT=NOW() | Request creation timestamp |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT=NOW() | Last update timestamp |

**Indexes:**
- PRIMARY KEY on `id`
- FOREIGN KEY on `user_id`

**Constraints:**
- Cascade delete from users (if user deleted, requests are deleted)

**Sample Data:**
```sql
INSERT INTO requests (user_id, type, status, created_at, updated_at)
VALUES (1, 'training', 'pending', NOW(), NOW());
```

---

### meetings

Stores meeting details for approved requests.

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| id | SERIAL | PRIMARY KEY | Unique meeting identifier |
| request_id | INTEGER | NOT NULL, FK(requests.id), UNIQUE | Associated request |
| meeting_link | VARCHAR(500) | NOT NULL | URL to the meeting (auto-generated) |
| scheduled_time | TIMESTAMP | NULL | Meeting scheduled time (optional) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT=NOW() | Meeting creation timestamp |

**Indexes:**
- PRIMARY KEY on `id`
- FOREIGN KEY on `request_id`
- UNIQUE on `request_id` (one meeting per request)

**Constraints:**
- Cascade delete from requests (if request deleted, meeting is deleted)

**Sample Data:**
```sql
INSERT INTO meetings (request_id, meeting_link, scheduled_time, created_at)
VALUES (1, 'https://meeting.example.com/room/abc123def456', NULL, NOW());
```

---

## Entity Relationship Diagram (ERD)

```
┌─────────────────┐
│     USERS       │
├─────────────────┤
│ id (PK)         │
│ name            │
│ email (UNIQUE)  │
│ password        │
│ role            │
│ created_at      │
└────────┬────────┘
         │ 1:N
         │
         ├────────────────────┐
         │                    │
         ▼                    ▼
┌────────────────────┐  ┌──────────────────┐
│    REQUESTS        │  │    MEETINGS      │
├────────────────────┤  ├──────────────────┤
│ id (PK)            │  │ id (PK)          │
│ user_id (FK)       │◄─┤ request_id (FK)  │
│ type               │  │ meeting_link     │
│ status             │  │ scheduled_time   │
│ created_at         │  │ created_at       │
│ updated_at         │  └──────────────────┘
└────────────────────┘
```

---

## Relationships

### Users → Requests (One-to-Many)
- One user can have multiple requests
- Deleting a user cascades to delete their requests
- A request must belong to a user

### Requests → Meetings (One-to-One)
- One request can have at most one meeting
- Meeting is created when request is approved
- Deleting a request cascades to delete the meeting

---

## Query Examples

### Get All Pending Requests for a User
```sql
SELECT r.* FROM requests r
WHERE r.user_id = 1 AND r.status = 'pending';
```

### Get Request with Associated User and Meeting
```sql
SELECT r.*, u.name as user_name, m.meeting_link
FROM requests r
LEFT JOIN users u ON r.user_id = u.id
LEFT JOIN meetings m ON r.id = m.request_id
WHERE r.id = 1;
```

### Get All Approved Requests with Meeting Links
```sql
SELECT r.*, m.meeting_link, u.email
FROM requests r
INNER JOIN meetings m ON r.id = m.request_id
INNER JOIN users u ON r.user_id = u.id
WHERE r.status = 'approved';
```

### Count Requests by Status
```sql
SELECT status, COUNT(*) as count
FROM requests
GROUP BY status;
```

### Get User Statistics
```sql
SELECT 
    u.id,
    u.name,
    u.email,
    COUNT(r.id) as total_requests,
    SUM(CASE WHEN r.status = 'pending' THEN 1 ELSE 0 END) as pending_requests,
    SUM(CASE WHEN r.status = 'approved' THEN 1 ELSE 0 END) as approved_requests
FROM users u
LEFT JOIN requests r ON u.id = r.user_id
GROUP BY u.id, u.name, u.email;
```

---

## Indexes Strategy

Current indexes for optimal query performance:

```sql
-- Primary keys (automatic)
CREATE INDEX idx_users_id ON users(id);
CREATE INDEX idx_requests_id ON requests(id);
CREATE INDEX idx_meetings_id ON meetings(id);

-- Foreign keys (for joins)
CREATE INDEX idx_requests_user_id ON requests(user_id);
CREATE INDEX idx_meetings_request_id ON meetings(request_id);

-- Unique constraints
CREATE UNIQUE INDEX idx_users_email ON users(email);
CREATE UNIQUE INDEX idx_meetings_request_id_unique ON meetings(request_id);

-- For filtering and sorting
CREATE INDEX idx_requests_status ON requests(status);
CREATE INDEX idx_requests_created_at ON requests(created_at DESC);
CREATE INDEX idx_users_created_at ON users(created_at DESC);

-- Composite indexes for common queries
CREATE INDEX idx_requests_user_status ON requests(user_id, status);
CREATE INDEX idx_requests_user_created ON requests(user_id, created_at DESC);
```

---

## Migration Strategy

Using Alembic (Python migration tool):

```bash
# Initialize Alembic
alembic init alembic

# Create a migration
alembic revision --autogenerate -m "Initial schema"

# Apply migrations
alembic upgrade head

# Rollback
alembic downgrade -1
```

---

## Backup & Recovery

### Full Database Backup
```bash
pg_dump -U user -d data_engineering_platform > backup_full.sql
```

### Selective Table Backup
```bash
pg_dump -U user -d data_engineering_platform -t users -t requests > backup_selective.sql
```

### Restore Backup
```bash
psql -U user -d data_engineering_platform < backup_full.sql
```

### Export to CSV
```bash
psql -U user -d data_engineering_platform \
    -c "COPY users TO STDOUT WITH CSV HEADER" > users.csv
```

---

## Performance Considerations

### Query Optimization
1. **Use indexes** for frequently filtered columns
2. **Limit result sets** with LIMIT and OFFSET
3. **Avoid SELECT *** - specify needed columns
4. **Use EXPLAIN ANALYZE** to check query plans

### Connection Pooling
```python
# In production, use PgBouncer or SQLAlchemy connection pooling
engine = create_engine(
    DATABASE_URL,
    pool_size=20,
    max_overflow=40,
    pool_pre_ping=True,
    echo=False
)
```

### Database Maintenance
```bash
# Analyze table statistics (monthly)
ANALYZE;

# Vacuum (weekly)
VACUUM;

# Full vacuum (maintenance window)
VACUUM FULL;

# Check table bloat
SELECT * FROM pg_stat_user_tables WHERE n_live_tup > 0;
```

---

## Data Retention Policy

| Table | Retention | Action |
|-------|-----------|--------|
| users | Indefinite | Keep unless user requests deletion |
| requests | 1 year | Archive after 1 year |
| meetings | 1 year | Archive after 1 year |

Archive strategy:
```bash
# Create archive table
CREATE TABLE requests_archive AS
SELECT * FROM requests WHERE created_at < NOW() - INTERVAL '1 year';

# Delete from main table
DELETE FROM requests WHERE created_at < NOW() - INTERVAL '1 year';
```

---

## Access Control

### User Permissions
```sql
-- User can only see their own requests
SELECT * FROM requests WHERE user_id = CURRENT_USER_ID;
```

### Admin Permissions
```sql
-- Admins can see all requests
SELECT * FROM requests;
```

---

## Database Security

1. **Use strong passwords** for database users
2. **Limit connection IP ranges** in PostgreSQL configuration
3. **Enable SSL connections** to database
4. **Use secrets management** for credentials
5. **Audit logging** for sensitive operations
6. **Regular backups** with encryption
7. **Row-level security** (RLS) for advanced access control

---

## Monitoring Queries

### Database Size
```sql
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Active Connections
```sql
SELECT 
    datname,
    count(*) as connections,
    state
FROM pg_stat_activity
GROUP BY datname, state
ORDER BY connections DESC;
```

### Slow Queries
```sql
SELECT 
    query,
    calls,
    total_time,
    mean_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

### Table Statistics
```sql
SELECT
    schemaname,
    tablename,
    n_live_tup as live_rows,
    n_dead_tup as dead_rows,
    n_inserts + n_updates + n_deletes as total_changes
FROM pg_stat_user_tables
ORDER BY n_live_tup DESC;
```
