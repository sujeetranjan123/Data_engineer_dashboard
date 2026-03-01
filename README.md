# Data Engineering Platform

A full-stack web application for Data Engineering training and job assistance with role-based access control (RBAC).

## Features

### User Features
- **User Registration & Login**: Secure JWT-based authentication
- **Request Submission**: Submit requests for Training or Job Assistance
- **Request Tracking**: View request status (pending, approved, rejected)
- **Meeting Links**: Access generated meeting links once approved

### Admin Features
- **Dashboard**: Comprehensive view of all users and requests
- **Request Management**: Approve or reject pending requests
- **Meeting Generation**: Automatically generate meeting links upon approval
- **User Management**: View all registered users

## Tech Stack

### Backend
- **Framework**: FastAPI 0.104.1
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy 2.0
- **Authentication**: JWT (JSON Web Tokens) with python-jose
- **Password Hashing**: Bcrypt via passlib
- **Server**: Uvicorn

### Frontend
- **Framework**: Next.js 14
- **UI**: React 18
- **Language**: TypeScript
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS

## Project Structure

```
data-engineering-platform/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   │       ├── auth.py          # Authentication endpoints
│   │   │       ├── users.py         # User endpoints
│   │   │       └── admin.py         # Admin endpoints
│   │   ├── core/
│   │   │   ├── config.py            # Configuration settings
│   │   │   └── security.py          # JWT and password utilities
│   │   ├── db/
│   │   │   └── database.py          # Database connection
│   │   ├── models/
│   │   │   ├── user.py              # User model
│   │   │   ├── request.py           # Request model
│   │   │   └── meeting.py           # Meeting model
│   │   ├── schemas/
│   │   │   └── schemas.py           # Pydantic models
│   │   └── main.py                  # FastAPI application
│   ├── requirements.txt             # Python dependencies
│   ├── .env.example                 # Environment variables template
│   └── .gitignore
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx             # Home page
│   │   │   ├── login/page.tsx       # Login page
│   │   │   ├── register/page.tsx    # Registration page
│   │   │   ├── dashboard/page.tsx   # User dashboard
│   │   │   ├── admin/dashboard/page.tsx  # Admin dashboard
│   │   │   ├── layout.tsx           # Root layout
│   │   │   └── globals.css          # Global styles
│   │   ├── api/
│   │   │   └── index.ts             # API client
│   │   ├── components/
│   │   │   ├── Navigation.tsx       # Navigation component
│   │   │   └── ProtectedRoute.tsx   # Protected route wrapper
│   │   ├── store/
│   │   │   └── auth.ts              # Auth state management
│   │   └── types/
│   │       └── index.ts             # TypeScript interfaces
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.js
│   ├── .env.local
│   └── .gitignore
├── setup_db.sh                      # Database setup script
├── .gitignore
└── README.md
```

## Database Models

### User
```python
- id (Primary Key)
- name (String)
- email (String, Unique)
- password (String, Hashed)
- role (String: 'user' or 'admin')
- created_at (DateTime)
```

### Request
```python
- id (Primary Key)
- user_id (Foreign Key -> User)
- type (String: 'training' or 'job_assistance')
- status (String: 'pending', 'approved', or 'rejected')
- created_at (DateTime)
- updated_at (DateTime)
```

### Meeting
```python
- id (Primary Key)
- request_id (Foreign Key -> Request, Unique)
- meeting_link (String)
- scheduled_time (DateTime, Optional)
- created_at (DateTime)
```

## Installation & Setup

### Prerequisites
- Python 3.8+
- Node.js 16+
- PostgreSQL 12+
- npm or yarn

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd data-engineering-platform/backend
   ```

2. **Create and activate virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and update:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/data_engineering_platform
   SECRET_KEY=your-secret-key-change-in-production
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   ```

5. **Set up PostgreSQL database**
   
   Option A: Using the setup script
   ```bash
   chmod +x ../setup_db.sh
   ../setup_db.sh
   ```
   
   Option B: Manual setup
   ```bash
   # Connect to PostgreSQL
   psql -U postgres
   
   # Run these commands:
   CREATE DATABASE data_engineering_platform;
   CREATE USER user WITH PASSWORD 'password';
   ALTER ROLE user SET client_encoding TO 'utf8';
   ALTER ROLE user SET default_transaction_isolation TO 'read committed';
   ALTER ROLE user SET timezone TO 'UTC';
   ALTER DATABASE data_engineering_platform OWNER TO user;
   GRANT ALL PRIVILEGES ON DATABASE data_engineering_platform TO user;
   \q
   ```

6. **Run the application**
   ```bash
   python -m uvicorn app.main:app --reload
   ```
   
   The API will be available at `http://localhost:8000`
   - API Docs: `http://localhost:8000/docs`
   - ReDoc: `http://localhost:8000/redoc`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd data-engineering-platform/frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables** (already configured)
   ```bash
   .env.local is pre-configured with NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```
   
   The application will be available at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get JWT token

### User Routes (Requires Authentication)
- `GET /api/users/me` - Get current user info
- `POST /api/users/requests` - Create a new request
- `GET /api/users/requests` - Get user's requests
- `GET /api/users/requests/{id}` - Get request details

### Admin Routes (Requires Admin Role)
- `GET /api/admin/users` - Get all users
- `GET /api/admin/requests` - Get all requests (with optional status filter)
- `GET /api/admin/requests/{id}` - Get request details
- `PATCH /api/admin/requests/{id}` - Update request status

## Authentication Flow

1. **Registration**
   - User submits name, email, and password
   - Password is hashed using bcrypt
   - User is stored with role='user'

2. **Login**
   - User submits email and password
   - Password is verified against hash
   - JWT token is generated containing user_id, email, and role
   - Token is stored in localStorage on client

3. **Protected Routes**
   - Frontend checks localStorage for token
   - Token is included in Authorization header: `Bearer <token>`
   - Backend verifies JWT signature and expiration
   - User info is decoded from token

## Demo Credentials

After setup, you can create test accounts or use the provided demo credentials:

**Admin Account:**
- Email: `admin@example.com`
- Password: `admin123`

To create an admin account:
```bash
# Access PostgreSQL
psql -U user -d data_engineering_platform

# Insert admin user (password must be hashed first)
INSERT INTO users (name, email, password, role, created_at) 
VALUES ('Admin', 'admin@example.com', '$2b$12$...', 'admin', NOW());
```

Or use the register endpoint with manual role update via database.

## Request Flow

### User Flow
1. User registers/logs in
2. User submits a request (Training or Job Assistance)
3. Request status starts as "pending"
4. User can view request status
5. Admin approves/rejects
6. Upon approval, meeting link is auto-generated
7. User can see and access meeting link

### Admin Flow
1. Admin logs in
2. Views dashboard with all requests and users
3. Sees pending requests
4. Can approve (generates meeting link) or reject
5. Can filter requests by status
6. Can view all users

## Security Features

- **Password Hashing**: bcrypt with configurable salt rounds
- **JWT Authentication**: Signed tokens with expiration
- **Role-Based Access Control**: User vs Admin roles
- **CORS Configuration**: Whitelist specific origins
- **SQL Injection Protection**: SQLAlchemy ORM parameterized queries
- **XSS Protection**: React automatic escaping + CSP headers
- **HTTPS Ready**: Configuration supports SSL/TLS

## Running Tests

Backend tests (create `backend/tests/` directory):

```bash
cd backend
pytest -v
```

Frontend tests (create `frontend/__tests__/` directory):

```bash
cd frontend
npm test
```

## Production Deployment

### Backend (FastAPI)
1. Set `DEBUG=False` in `.env`
2. Generate a secure `SECRET_KEY` (min 32 chars)
3. Use production database
4. Deploy with Gunicorn:
   ```bash
   gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker
   ```
5. Use HTTPS/TLS
6. Set proper CORS origins

### Frontend (Next.js)
1. Build for production:
   ```bash
   npm run build
   npm run start
   ```
2. Deploy to Vercel, Netlify, or self-hosted
3. Update `NEXT_PUBLIC_API_URL` to production backend
4. Enable caching and compression

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running: `psql -U postgres`
- Check DATABASE_URL format in `.env`
- Verify database user permissions

### CORS Errors
- Ensure frontend URL is in FastAPI CORS allow_origins
- Check backend `.env` settings
- Verify frontend API URL is correct

### JWT Token Issues
- Clear localStorage and re-login: `localStorage.clear()`
- Check token expiration in `.env` (ACCESS_TOKEN_EXPIRE_MINUTES)
- Verify SECRET_KEY is consistent across deployments

### Meeting Link Not Generated
- Check admin approval flow
- Verify database constraints
- Check application logs for errors

## Contributing

1. Create a feature branch: `git checkout -b feature/name`
2. Make changes and commit: `git commit -am 'Add feature'`
3. Push to branch: `git push origin feature/name`
4. Create Pull Request

## License

MIT License - See LICENSE file for details

## Support

For issues, questions, or suggestions:
1. Check existing issues
2. Create a detailed issue with reproduction steps
3. Include error messages and logs

## Future Enhancements

- [ ] Email notifications for request updates
- [ ] Video call integration (Zoom, Google Meet)
- [ ] User profile management
- [ ] Request comments/notes
- [ ] Admin analytics dashboard
- [ ] Two-factor authentication
- [ ] Rate limiting
- [ ] API logging and monitoring
- [ ] Unit and integration tests
- [ ] Docker containerization
