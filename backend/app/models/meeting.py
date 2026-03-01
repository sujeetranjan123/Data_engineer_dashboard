from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.db.database import Base


class Meeting(Base):
    """Meeting model for scheduled meetings."""
    
    __tablename__ = "meetings"
    
    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("requests.id"), nullable=False, unique=True, index=True)
    meeting_link = Column(String(500), nullable=False)
    scheduled_time = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    def __repr__(self):
        return f"<Meeting(id={self.id}, request_id={self.request_id}, meeting_link={self.meeting_link})>"
