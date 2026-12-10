"""Journal entry endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.journal import JournalEntry
from app.schemas.journal import JournalEntryCreate, JournalEntryUpdate, JournalEntryOut

router = APIRouter()

@router.get("/", response_model=List[JournalEntryOut])
def list_entries(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    return db.query(JournalEntry).filter(JournalEntry.user_id == current_user.id).order_by(JournalEntry.entry_date.desc()).all()

@router.post("/", response_model=JournalEntryOut, status_code=201)
def create_entry(
    entry_in: JournalEntryCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    entry = db.query(JournalEntry).filter(
        JournalEntry.user_id == current_user.id,
        JournalEntry.entry_date == entry_in.entry_date,
    ).first()
    if entry:
        for field, value in entry_in.model_dump(exclude_unset=True).items():
            setattr(entry, field, value)
        db.commit()
        db.refresh(entry)
        return entry
    entry = JournalEntry(
        user_id=current_user.id,
        entry_date=entry_in.entry_date,
        content=entry_in.content,
        mood=entry_in.mood,
        energy=entry_in.energy,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry

@router.get("/{entry_id}", response_model=JournalEntryOut)
def get_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    entry = db.query(JournalEntry).filter(JournalEntry.id == entry_id, JournalEntry.user_id == current_user.id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    return entry

@router.put("/{entry_id}", response_model=JournalEntryOut)
def update_entry(
    entry_id: int,
    entry_in: JournalEntryUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    entry = db.query(JournalEntry).filter(JournalEntry.id == entry_id, JournalEntry.user_id == current_user.id).first()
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
    entry = db.query(JournalEntry).filter(JournalEntry.id == entry_id, JournalEntry.user_id == current_user.id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    db.delete(entry)
    db.commit()
    return None