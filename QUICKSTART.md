# Quick Start Guide

## Prerequisites
- Python 3.8+ with pip
- Node.js 16+ with npm
- PostgreSQL 12+
- Git

## Option 1: Automated Setup (macOS/Linux)

```bash
chmod +x quickstart.sh
./quickstart.sh
```

Then follow the instructions shown.

## Option 2: Manual Setup

### 1. Setup PostgreSQL Database

```bash
# Mac with Homebrew
brew install postgresql@15
brew services start postgresql@15

# Then run the setup script
chmod +x setup_db.sh
./setup_db.sh
```

Or manually in psql:
```bash
psql -U postgres
CREATE DATABASE data_engineering_platform;
CREATE USER user WITH PASSWORD 'password';
ALTER DATABASE data_engineering_platform OWNER TO user;
GRANT ALL PRIVILEGES ON DATABASE data_engineering_platform TO user;
\q
```

### 2. Setup Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Copy env file
cp .env.example .env

# Edit .env with your database credentials (should already match above)
# DATABASE_URL=postgresql://user:password@localhost:5432/data_engineering_platform

# Run server
python -m uvicorn app.main:app --reload
```

Server runs at: http://localhost:8000
API Docs: http://localhost:8000/docs

### 3. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:3000

## Testing the Application

### 1. Create a User Account

Visit http://localhost:3000/register and create an account.

### 2. User Features Test

- Login with your account
- Create a training/job assistance request
- View request status (should be "pending")
- Wait for admin approval

### 3. Admin Features Test (Need Admin Account)

Option A: Create admin via Database
```bash
psql -U user -d data_engineering_platform

-- First, create a user account normally via the app
-- Then update their role
UPDATE users SET role='admin' WHERE email='youradmin@example.com';
```

Option B: Create through code (in a Python script):
```python
from app.core.security import get_password_hash
from app.db.database import SessionLocal
from app.models import User

db = SessionLocal()
admin = User(
    name="Admin",
    email="admin@example.com",
    password=get_password_hash("admin123"),
    role="admin"
)
db.add(admin)
db.commit()
```

Then:
- Login as admin
- View all users in admin dashboard
- View all requests
- Approve/reject requests
- See automatically generated meeting links

## Troubleshooting

### PostgreSQL Connection Error
```bash
# Check if PostgreSQL is running
psql -U postgres

# If not found, install it
brew install postgresql@15
brew services start postgresql@15
```

### Port Already in Use
```bash
# Backend (find and kill process on 8000)
lsof -i :8000
kill -9 <PID>

# Frontend (find and kill process on 3000)
lsof -i :3000
kill -9 <PID>
```

### Module Not Found Errors
```bash
# Backend - Reinstall dependencies
cd backend
source venv/bin/activate
pip install -r requirements.txt

# Frontend - Reinstall dependencies
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Database Errors
```bash
# Drop and recreate database
psql -U postgres
DROP DATABASE data_engineering_platform;
# Then run setup_db.sh again
```

## Next Steps

1. ✅ Both servers running? 
2. ✅ Can register/login?
3. ✅ Can create requests as user?
4. ✅ Can approve requests as admin?
5. See meeting link appear?

Great! Now you can:
- Customize the UI styling
- Add more features
- Deploy to production
- Add tests
- Integrate real video calling

## File Changes Needed for Production

### Backend (.env)
```
DATABASE_URL=<your-production-db>
SECRET_KEY=<generate-new-secure-key>
DEBUG=False
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=<your-production-api-url>
```

## Need Help?

1. Check logs in terminal where server is running
2. Check browser console (F12) for frontend errors
3. Read the main README.md for more details
4. Check API docs at http://localhost:8000/docs
