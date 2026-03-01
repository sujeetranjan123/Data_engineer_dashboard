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