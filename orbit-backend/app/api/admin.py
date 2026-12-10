"""Admin dashboard endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.api.deps import get_current_admin
from app.models.user import User
from app.schemas.user import UserOut

router = APIRouter()

@router.get("/users", response_model=List[UserOut])
def list_users(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    return db.query(User).all()

@router.get("/stats")
def system_stats(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    return {
        "users": db.query(User).count(),
        "admins": db.query(User).filter(User.is_admin == True).count(),
    }

@router.put("/users/{user_id}/status")
def toggle_status(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = not user.is_active
    db.commit()
    return {"id": user.id, "is_active": user.is_active}