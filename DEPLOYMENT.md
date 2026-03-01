# Deployment Guide

## Option 1: Docker Deployment (Recommended)

### Prerequisites
- Docker
- Docker Compose

### Deploy Locally with Docker

```bash
# Build and start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Services will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Database: localhost:5432

### Stop and Clean Up

```bash
# Stop containers
docker-compose down

# Remove volumes (careful - deletes data)
docker-compose down -v

# Remove images
docker rmi de_platform_backend de_platform_frontend
```

---

## Option 2: Cloud Deployment

### Deploy Backend to Heroku

1. **Prerequisites**
   ```bash
   npm install -g heroku
   heroku login
   ```

2. **Create Heroku App**
   ```bash
   cd backend
   heroku create your-app-name-backend
   ```

3. **Add PostgreSQL**
   ```bash
   heroku addons:create heroku-postgresql:hobby-dev
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set SECRET_KEY="your-secret-key"
   heroku config:set DEBUG="False"
   ```

5. **Create Procfile**
   ```
   web: gunicorn app.main:app
   ```

6. **Deploy**
   ```bash
   git push heroku main
   ```

### Deploy Frontend to Vercel

1. **Prerequisites**
   ```bash
   npm install -g vercel
   vercel login
   ```

2. **Deploy**
   ```bash
   cd frontend
   vercel
   ```

3. **Configure Environment**
   - Set `NEXT_PUBLIC_API_URL` to your Heroku backend URL

### Deploy Backend to AWS EC2

1. **Launch EC2 Instance**
   - Use Ubuntu 22.04 LTS AMI
   - Security groups: Allow SSH (22), HTTP (80), HTTPS (443), Custom TCP (8000)

2. **Setup Instance**
   ```bash
   sudo apt update
   sudo apt install -y python3-pip python3-venv postgresql postgresql-contrib nginx

   # Clone repository
   git clone <repo-url>
   cd data-engineering-platform/backend

   # Setup Python environment
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt

   # Setup database
   sudo -u postgres psql
   # Create database and user
   ```

3. **Configure Gunicorn**
   ```bash
   pip install gunicorn
   ```

4. **Create Systemd Service**
   ```bash
   sudo nano /etc/systemd/system/de-platform.service
   ```
   
   ```ini
   [Unit]
   Description=Data Engineering Platform Backend
   After=network.target

   [Service]
   User=ubuntu
   WorkingDirectory=/home/ubuntu/data-engineering-platform/backend
   ExecStart=/home/ubuntu/data-engineering-platform/backend/venv/bin/gunicorn \
       --workers 4 \
       --worker-class uvicorn.workers.UvicornWorker \
       --bind 0.0.0.0:8000 \
       app.main:app
   Restart=always

   [Install]
   WantedBy=multi-user.target
   ```

5. **Start Service**
   ```bash
   sudo systemctl start de-platform
   sudo systemctl enable de-platform
   ```

6. **Configure Nginx**
   ```bash
   sudo nano /etc/nginx/sites-available/de-platform
   ```
   
   ```nginx
   upstream de_platform {
       server 127.0.0.1:8000;
   }

   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://de_platform;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

7. **Enable Nginx Site**
   ```bash
   sudo ln -s /etc/nginx/sites-available/de-platform /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

8. **Setup SSL with Let's Encrypt**
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

### Deploy Frontend to Netlify

1. **Connect GitHub Repository**
   - Go to https://netlify.com
   - Connect your Git repository
   - Select frontend folder as publish directory

2. **Build Settings**
   ```
   Build command: npm run build
   Publish directory: .next
   ```

3. **Environment Variables**
   ```
   NEXT_PUBLIC_API_URL=https://your-backend-url.com
   ```

---

## Production Checklist

### Backend
- [ ] Update `SECRET_KEY` to random 32+ character string
- [ ] Set `DEBUG=False`
- [ ] Use production database with regular backups
- [ ] Enable HTTPS/TLS
- [ ] Configure proper CORS origins
- [ ] Set up logging and monitoring
- [ ] Configure database connection pooling
- [ ] Run with Gunicorn (4+ workers)
- [ ] Use Nginx/Apache as reverse proxy
- [ ] Set up automated backups
- [ ] Configure CI/CD pipeline

### Frontend
- [ ] Build optimization: `npm run build`
- [ ] Environment variables configured
- [ ] API URL points to production backend
- [ ] Analytics configured
- [ ] Error tracking enabled (Sentry, etc.)
- [ ] Performance monitoring set up

### Database
- [ ] Regular backups automated
- [ ] Connection pooling enabled
- [ ] Query optimization done
- [ ] Indexes created for foreign keys
- [ ] SSL connections enabled
- [ ] User passwords secure
- [ ] Database firewall rules configured

### Security
- [ ] HTTPS/TLS enabled everywhere
- [ ] CORS properly configured
- [ ] Rate limiting implemented
- [ ] Input validation comprehensive
- [ ] SQL injection prevention verified
- [ ] XSS protection enabled
- [ ] CSRF tokens configured
- [ ] Security headers set (HSTS, CSP, etc.)

### Monitoring & Logging
- [ ] Application logs configured
- [ ] Error tracking set up
- [ ] Performance monitoring enabled
- [ ] Uptime monitoring configured
- [ ] Alerts configured for critical issues
- [ ] Log retention policy set

---

## Scaling Considerations

### Horizontal Scaling
```bash
# Run multiple backend instances
docker-compose up -d --scale backend=3
```

### Database Scaling
- Read replicas for high traffic
- Connection pooling (PgBouncer)
- Partitioning for large tables

### Caching
- Redis for session storage
- CDN for static assets
- Database query caching

### Load Balancing
- Nginx load balancer
- Cloud load balancer (AWS ALB, GCP LB)
- DNS-based load balancing

---

## Backup & Recovery

### Database Backups
```bash
# Automated daily backup
pg_dump data_engineering_platform > backup_$(date +%Y%m%d).sql

# Restore from backup
psql data_engineering_platform < backup_20240301.sql
```

### Application Backups
- Version control (GitHub)
- Docker image registry (Docker Hub, ECR)
- Infrastructure as Code (Terraform, CloudFormation)

---

## Rollback Strategy

1. **Keep previous versions** in Docker registry
2. **Database migrations** - plan for rollback
3. **API versioning** - support multiple versions
4. **Feature flags** - enable/disable features without deployment
5. **Blue-green deployment** - maintain two production environments

---

## Monitoring and Alerts

### Key Metrics
- API response time
- Error rate
- Database connection count
- Server CPU/Memory usage
- Disk space usage
- Database transaction time

### Tools
- Datadog
- New Relic
- Prometheus + Grafana
- CloudWatch (AWS)
- Stackdriver (GCP)

---

## Cost Optimization

- Use reserved instances for stable workload
- Auto-scaling for variable workload
- CDN for static assets
- Database optimization
- Remove unused resources
- Monitor and set budgets
