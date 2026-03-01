from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, Literal


# User schemas
class UserRegister(BaseModel):
    """Schema for user registration."""
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    """Schema for user login."""
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    """Schema for user response."""
    id: int
    name: str
    email: str
    role: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    """Schema for token response."""
    access_token: str
    token_type: str
    user: UserResponse


# Request schemas
class RequestCreate(BaseModel):
    """Schema for creating a request."""
    type: Literal["training", "job_assistance"]


class RequestResponse(BaseModel):
    """Schema for request response."""
    id: int
    user_id: int
    type: str
    status: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class RequestUpdate(BaseModel):
    """Schema for updating request status."""
    status: Literal["pending", "approved", "rejected"]


# Meeting schemas
class MeetingCreate(BaseModel):
    """Schema for creating a meeting."""
    request_id: int
    meeting_link: str
    scheduled_time: Optional[datetime] = None


class MeetingResponse(BaseModel):
    """Schema for meeting response."""
    id: int
    request_id: int
    meeting_link: str
    scheduled_time: Optional[datetime]
    created_at: datetime
    
    class Config:
        from_attributes = True


# Combined schemas
class RequestWithMeeting(BaseModel):
    """Schema for request with meeting details."""
    id: int
    user_id: int
    type: str
    status: str
    created_at: datetime
    updated_at: datetime
    meeting: Optional[MeetingResponse] = None
    
    class Config:
        from_attributes = True
