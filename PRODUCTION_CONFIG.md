# Production Configuration Guide

## Environment Variables Setup

### Backend Production (.env)

```bash
# Database Configuration
DATABASE_URL=postgresql://prod_user:strong_password_here@db.production.com:5432/data_engineering_platform

# Security
SECRET_KEY=generate_with_secrets_token_urlsafe_32_base64
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Application
APP_NAME=Data Engineering Platform
DEBUG=False
ENVIRONMENT=production

# Server
WORKERS=4
WORKER_CLASS=uvicorn.workers.UvicornWorker

# CORS
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Logging
LOG_LEVEL=INFO
LOG_FILE=/var/log/de-platform/api.log
```

### Frontend Production (.env.local)

```bash
# API Configuration
NEXT_PUBLIC_API_URL=https://api.yourdomain.com

# Analytics (Optional)
NEXT_PUBLIC_ANALYTICS_ID=your_analytics_id

# Environment
NODE_ENV=production
```

---

## Generate Secure Secret Key

```bash
# Linux/macOS
python3 -c "import secrets; print(secrets.token_urlsafe(32))"

# Or using OpenSSL
openssl rand -base64 32

# Or using Python's secrets module
python3 << 'EOF'
import secrets
print(secrets.token_urlsafe(32))
EOF
```

**Output Example:**
```
TG2rL5kP9mQ8wN3xJ4vZ6cY7bH8aF1dE0sP2qR3tU4v5W6x7Y8z9A0b1C2d3E4f5G6
```

---

## Database Configuration

### PostgreSQL Production Setup

```bash
# Create strong password
openssl rand -base64 20

# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE data_engineering_platform;

# Create user with password
CREATE USER prod_user WITH PASSWORD 'your_strong_password_here';

# Set user permissions
ALTER ROLE prod_user SET client_encoding TO 'utf8';
ALTER ROLE prod_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE prod_user SET default_transaction_deferrable TO on;
ALTER ROLE prod_user SET timezone TO 'UTC';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE data_engineering_platform TO prod_user;

# Exit
\q
```

### Connection String Format
```
postgresql://username:password@host:port/database_name
postgresql://prod_user:strong_password@db.example.com:5432/data_engineering_platform
```

---

## SSL/TLS Configuration

### For PostgreSQL

```bash
# Copy SSL certificate to PostgreSQL
sudo cp /path/to/cert.pem /var/lib/postgresql/

# Update connection string
DATABASE_URL=postgresql://user:pass@host:5432/db?sslmode=require
```

### For FastAPI (Uvicorn)

```bash
# With SSL certificates
uvicorn app.main:app \
  --host 0.0.0.0 \
  --port 443 \
  --ssl-keyfile=/path/to/key.pem \
  --ssl-certfile=/path/to/cert.pem
```

Or use Nginx as reverse proxy (recommended):

```nginx
server {
    listen 443 ssl;
    server_name api.yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## Gunicorn Configuration

### Production Server Setup

```bash
# Install Gunicorn
pip install gunicorn

# Run with multiple workers
gunicorn \
  --workers 4 \
  --worker-class uvicorn.workers.UvicornWorker \
  --worker-tmp-dir /dev/shm \
  --bind 0.0.0.0:8000 \
  --max-requests 1000 \
  --max-requests-jitter 50 \
  --timeout 30 \
  --access-logfile /var/log/de-platform/access.log \
  --error-logfile /var/log/de-platform/error.log \
  app.main:app
```

### Systemd Service Configuration

File: `/etc/systemd/system/de-platform.service`

```ini
[Unit]
Description=Data Engineering Platform
After=network.target postgresql.service
Wants=postgresql.service

[Service]
Type=notify
User=de-platform
WorkingDirectory=/home/de-platform/app
Environment="PATH=/home/de-platform/venv/bin"
ExecStart=/home/de-platform/venv/bin/gunicorn \
    --workers 4 \
    --worker-class uvicorn.workers.UvicornWorker \
    --bind unix:/run/de-platform.sock \
    --timeout 30 \
    app.main:app

# Restart policy
Restart=on-failure
RestartSec=5

# Logging
StandardOutput=journal
StandardError=journal
SyslogIdentifier=de-platform

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable de-platform
sudo systemctl start de-platform
sudo systemctl status de-platform
```

---

## Nginx Reverse Proxy Configuration

File: `/etc/nginx/sites-available/de-platform`

```nginx
# Upstream server
upstream de_platform_api {
    server unix:/run/de-platform.sock fail_timeout=0;
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name api.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

# HTTPS server
server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Logging
    access_log /var/log/nginx/de-platform-access.log;
    error_log /var/log/nginx/de-platform-error.log;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
    gzip_min_length 1000;

    # Proxy settings
    location / {
        proxy_pass http://de_platform_api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_buffering off;
        proxy_request_buffering off;
    }

    # WebSocket support
    location /ws {
        proxy_pass http://de_platform_api/ws;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

Enable Nginx site:
```bash
sudo ln -s /etc/nginx/sites-available/de-platform /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## SSL Certificate Management (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --nginx -d api.yourdomain.com

# Auto-renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer

# Check renewal
sudo certbot renew --dry-run
```

---

## Monitoring & Logging

### Application Logging

```python
# In app/main.py
import logging
from pythonjsonlogger import jsonlogger

# Setup JSON logging
logHandler = logging.StreamHandler()
formatter = jsonlogger.JsonFormatter()
logHandler.setFormatter(formatter)
logger = logging.getLogger()
logger.addHandler(logHandler)
logger.setLevel(logging.INFO)
```

### System Logging with Journalctl

```bash
# View logs
sudo journalctl -u de-platform -f

# Last 100 lines
sudo journalctl -u de-platform -n 100

# Since time
sudo journalctl -u de-platform --since "2024-03-01 10:00:00"
```

### Database Backup Automation

Create `/usr/local/bin/backup-db.sh`:

```bash
#!/bin/bash

BACKUP_DIR="/backups/de-platform"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DB_NAME="data_engineering_platform"
DB_USER="prod_user"

mkdir -p $BACKUP_DIR

# Backup database
pg_dump -U $DB_USER -d $DB_NAME | gzip > $BACKUP_DIR/backup_$TIMESTAMP.sql.gz

# Keep only last 30 days
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +30 -delete

echo "Backup completed: $BACKUP_DIR/backup_$TIMESTAMP.sql.gz"
```

Add to crontab:
```bash
sudo crontab -e

# Daily backup at 2 AM
0 2 * * * /usr/local/bin/backup-db.sh
```

---

## Performance Optimization

### Database Connection Pooling

```python
# In app/db/database.py
from sqlalchemy import create_engine

engine = create_engine(
    settings.DATABASE_URL,
    pool_size=20,
    max_overflow=40,
    pool_pre_ping=True,  # Test connections
    pool_recycle=3600,   # Recycle every hour
    echo=False,
)
```

### Redis Caching (Optional)

```python
# For session/request caching
import redis
from fastapi_cache2 import FastAPICache2
from fastapi_cache2.backends.redis import RedisBackend

redis_cache = redis.from_url("redis://localhost:6379")
FastAPICache2.init(RedisBackend(redis_cache), prefix="fastapi-cache")
```

### Frontend Optimization

```bash
# Next.js build optimization
npm run build

# Check bundle size
npm install --save-dev @next/bundle-analyzer
npx next-bundle-analyzer
```

---

## Security Checklist

- [ ] Change default database password
- [ ] Set strong SECRET_KEY (32+ chars)
- [ ] Enable HTTPS/TLS
- [ ] Configure CORS properly
- [ ] Set secure session cookies
- [ ] Enable HSTS header
- [ ] Configure firewall rules
- [ ] Enable SQL logging
- [ ] Setup intrusion detection
- [ ] Regular security updates
- [ ] Database backups automated
- [ ] API rate limiting enabled
- [ ] Input validation strict
- [ ] Output encoding proper
- [ ] Error messages don't leak info

---

## Monitoring Checklist

- [ ] Application health checks
- [ ] Database connection monitoring
- [ ] Disk space monitoring
- [ ] CPU/Memory monitoring
- [ ] API response time tracking
- [ ] Error rate monitoring
- [ ] User activity logging
- [ ] Failed login attempts logged
- [ ] Request rate monitoring
- [ ] Database slow query log

---

## Backup & Disaster Recovery

### Backup Strategy

```bash
# Daily backups
0 2 * * * pg_dump data_engineering_platform > /backups/daily_$(date +\%Y\%m\%d).sql

# Weekly full backup
0 3 * * 0 pg_dump data_engineering_platform | gzip > /backups/weekly_$(date +\%Y\%m\%d).sql.gz

# Monthly archive
0 4 1 * * pg_dump data_engineering_platform | gzip > /archive/monthly_$(date +\%Y\%m).sql.gz
```

### Recovery Procedure

```bash
# List available backups
ls -la /backups/

# Restore from backup
psql -U prod_user -d data_engineering_platform < /backups/backup_20240301.sql
```

---

## Configuration Validation

Create `validate_config.py`:

```python
import os
from dotenv import load_dotenv

load_dotenv()

required_vars = [
    'DATABASE_URL',
    'SECRET_KEY',
    'ALGORITHM',
    'ACCESS_TOKEN_EXPIRE_MINUTES',
]

for var in required_vars:
    if not os.getenv(var):
        print(f"ERROR: {var} not set")
        exit(1)

print("✅ All required variables are set")
```

Run before deployment:
```bash
python validate_config.py
```

---

## Summary Checklist

Before going to production:

- [x] Database configured with strong password
- [x] SECRET_KEY generated securely
- [x] HTTPS/TLS configured
- [x] Environment variables set
- [x] Logging configured
- [x] Backups automated
- [x] Monitoring setup
- [x] Security headers configured
- [x] CORS properly restricted
- [x] Rate limiting enabled
- [x] Database pooling configured
- [x] Gunicorn/Uvicorn configured
- [x] Nginx reverse proxy setup
- [x] Systemd service created
- [x] SSL certificates obtained
- [x] Auto-renewal configured
- [x] Firewall rules configured
- [x] Health checks enabled
- [x] Error pages configured
- [x] Documentation reviewed
