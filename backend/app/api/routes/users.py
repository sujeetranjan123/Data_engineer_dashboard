from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models import User, Request, Meeting
from app.schemas.schemas import RequestCreate, RequestResponse, RequestWithMeeting
from app.core.security import verify_token
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

router = APIRouter(prefix="/api/users", tags=["users"])

# Security scheme
security = HTTPBearer()


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    """Get current authenticated user from JWT token."""
    token = credentials.credentials
    payload = verify_token(token)
    
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    email = payload.get("sub")
    user = db.query(User).filter(User.email == email).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )
    
    return user


@router.get("/me", response_model=dict)
def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user information."""
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role,
        "created_at": current_user.created_at,
    }


@router.post("/requests", response_model=RequestResponse)
def create_request(
    request_data: RequestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new request for training or job assistance."""
    # Check if user already has a pending request
    existing_request = db.query(Request).filter(
        Request.user_id == current_user.id,
        Request.status == "pending"
    ).first()
    
    if existing_request:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You already have a pending request",
        )
    
    # Create new request
    new_request = Request(
        user_id=current_user.id,
        type=request_data.type,
        status="pending",
    )
    
    db.add(new_request)
    db.commit()
    db.refresh(new_request)
    
    return new_request


@router.get("/requests", response_model=List[RequestWithMeeting])
def get_user_requests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all requests for current user."""
    requests = db.query(Request).filter(Request.user_id == current_user.id).all()
    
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


@router.get("/requests/{request_id}", response_model=RequestWithMeeting)
def get_request_detail(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a specific request with meeting details."""
    request = db.query(Request).filter(
        Request.id == request_id,
        Request.user_id == current_user.id,
    ).first()
    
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
