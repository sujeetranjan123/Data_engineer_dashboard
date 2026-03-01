from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models import User, Request, Meeting
from app.schemas.schemas import RequestResponse, RequestUpdate, RequestWithMeeting, UserResponse
from app.core.security import verify_token
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import uuid

router = APIRouter(prefix="/api/admin", tags=["admin"])

# Security scheme
security = HTTPBearer()


def get_current_admin(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    """Get current authenticated admin user from JWT token."""
    token = credentials.credentials
    payload = verify_token(token)
    
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    email = payload.get("sub")
    role = payload.get("role")
    
    if role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )
    
    user = db.query(User).filter(User.email == email).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )
    
    return user


@router.get("/users", response_model=List[UserResponse])
def get_all_users(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Get all users (admin only)."""
    users = db.query(User).filter(User.role == "user").all()
    return users


@router.get("/requests", response_model=List[RequestWithMeeting])
def get_all_requests(
    status_filter: str = None,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Get all requests with optional status filter (admin only)."""
    query = db.query(Request)
    
    if status_filter:
        query = query.filter(Request.status == status_filter)
    
    requests = query.all()
    
    # Enrich requests with meeting data
    enriched_requests = []
    for req in requests:
        meeting = db.query(Meeting).filter(Meeting.request_id == req.id).first()
        enriched_requests.append({
            "id": req.id,
            "user_id": req.user_id,
            "type": req.type,
            "status": req.status,
            "created_at": req.created_at,
            "updated_at": req.updated_at,
            "meeting": meeting,
        })
    
    return enriched_requests


@router.patch("/requests/{request_id}", response_model=RequestWithMeeting)
def update_request_status(
    request_id: int,
    request_update: RequestUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Update request status and generate meeting link if approved (admin only)."""
    request = db.query(Request).filter(Request.id == request_id).first()
    
    if not request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found",
        )
    
    # Update request status
    request.status = request_update.status
    
    # If approving, create a meeting
    if request_update.status == "approved":
        # Check if meeting already exists
        existing_meeting = db.query(Meeting).filter(
            Meeting.request_id == request.id
        ).first()
        
        if not existing_meeting:
            # Generate a dummy meeting link
            meeting_link = f"https://meeting.example.com/room/{uuid.uuid4().hex[:12]}"
            
            new_meeting = Meeting(
                request_id=request.id,
                meeting_link=meeting_link,
            )
            
            db.add(new_meeting)
    
    db.commit()
    db.refresh(request)
    
    # Get meeting data
    meeting = db.query(Meeting).filter(Meeting.request_id == request.id).first()
    
    return {
        "id": request.id,
        "user_id": request.user_id,
        "type": request.type,
        "status": request.status,
        "created_at": request.created_at,
        "updated_at": request.updated_at,
        "meeting": meeting,
    }


@router.get("/requests/{request_id}", response_model=RequestWithMeeting)
def get_request_detail(
    request_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Get a specific request with meeting details (admin only)."""
    request = db.query(Request).filter(Request.id == request_id).first()
    
    if not request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found",
        )
    
    meeting = db.query(Meeting).filter(Meeting.request_id == request.id).first()
    
    return {
        "id": request.id,
        "user_id": request.user_id,
        "type": request.type,
        "status": request.status,
        "created_at": request.created_at,
        "updated_at": request.updated_at,
        "meeting": meeting,
    }
