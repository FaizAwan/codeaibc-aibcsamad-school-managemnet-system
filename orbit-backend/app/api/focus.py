"""Focus session endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.focus_session import FocusSession
from app.schemas.focus_session import FocusSessionCreate, FocusSessionOut

router = APIRouter()

@router.get("/", response_model=List[FocusSessionOut])
def list_sessions(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    return db.query(FocusSession).filter(FocusSession.user_id == current_user.id).order_by(FocusSession.started_at.desc()).all()

@router.post("/", response_model=FocusSessionOut, status_code=201)
def create_session(
    session_in: FocusSessionCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    session = FocusSession(
        user_id=current_user.id,
        task_id=session_in.task_id,
        duration_minutes=session_in.duration_minutes,
        completed=session_in.completed,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session

@router.put("/{session_id}", response_model=FocusSessionOut)
def update_session(
    session_id: int,
    session_in: FocusSessionCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    session = db.query(FocusSession).filter(FocusSession.id == session_id, FocusSession.user_id == current_user.id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    for field, value in session_in.model_dump(exclude_unset=True).items():
        setattr(session, field, value)
    db.commit()
    db.refresh(session)
    return session

@router.delete("/{session_id}", status_code=204)
def delete_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    session = db.query(FocusSession).filter(FocusSession.id == session_id, FocusSession.user_id == current_user.id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    db.delete(session)
    db.commit()
    return None