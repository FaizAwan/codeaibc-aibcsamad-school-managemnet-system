"""Time entry endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.time_entry import TimeEntry
from app.schemas.time_entry import TimeEntryCreate, TimeEntryOut

router = APIRouter()

@router.get("/", response_model=List[TimeEntryOut])
def list_entries(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    return db.query(TimeEntry).filter(TimeEntry.user_id == current_user.id).order_by(TimeEntry.created_at.desc()).all()

@router.post("/", response_model=TimeEntryOut, status_code=201)
def create_entry(
    entry_in: TimeEntryCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    entry = TimeEntry(
        user_id=current_user.id,
        project_id=entry_in.project_id,
        description=entry_in.description,
        minutes=entry_in.minutes,
        started_at=entry_in.started_at,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry

@router.get("/{entry_id}", response_model=TimeEntryOut)
def get_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    entry = db.query(TimeEntry).filter(TimeEntry.id == entry_id, TimeEntry.user_id == current_user.id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    return entry

@router.put("/{entry_id}", response_model=TimeEntryOut)
def update_entry(
    entry_id: int,
    entry_in: TimeEntryCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    entry = db.query(TimeEntry).filter(TimeEntry.id == entry_id, TimeEntry.user_id == current_user.id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    for field, value in entry_in.model_dump(exclude_unset=True).items():
        setattr(entry, field, value)
    db.commit()
    db.refresh(entry)
    return entry

@router.delete("/{entry_id}", status_code=204)
def delete_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    entry = db.query(TimeEntry).filter(TimeEntry.id == entry_id, TimeEntry.user_id == current_user.id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    db.delete(entry)
    db.commit()
    return None