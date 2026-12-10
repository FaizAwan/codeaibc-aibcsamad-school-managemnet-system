"""Note and folder endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.note import Note, NoteFolder
from app.schemas.note import NoteCreate, NoteUpdate, NoteOut, NoteFolderCreate, NoteFolderOut

router = APIRouter()

# Folders
@router.get("/folders", response_model=List[NoteFolderOut])
def list_folders(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    return db.query(NoteFolder).filter(NoteFolder.user_id == current_user.id).all()

@router.post("/folders", response_model=NoteFolderOut, status_code=201)
def create_folder(
    folder_in: NoteFolderCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    folder = NoteFolder(user_id=current_user.id, name=folder_in.name)
    db.add(folder)
    db.commit()
    db.refresh(folder)
    return folder

# Notes
@router.get("/", response_model=List[NoteOut])
def list_notes(
    folder_id: Optional[int] = None,
    pinned: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    q = db.query(Note).filter(Note.user_id == current_user.id)
    if folder_id is not None:
        q = q.filter(Note.folder_id == folder_id)
    if pinned is not None:
        q = q.filter(Note.is_pinned == pinned)
    return q.order_by(Note.updated_at.desc()).all()

@router.post("/", response_model=NoteOut, status_code=201)
def create_note(
    note_in: NoteCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    note = Note(
        user_id=current_user.id,
        folder_id=note_in.folder_id,
        title=note_in.title,
        content=note_in.content,
        is_pinned=note_in.is_pinned,
        is_favorite=note_in.is_favorite,
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return note

@router.get("/{note_id}", response_model=NoteOut)
def get_note(
    note_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    note = db.query(Note).filter(Note.id == note_id, Note.user_id == current_user.id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note

@router.put("/{note_id}", response_model=NoteOut)
def update_note(
    note_id: int,
    note_in: NoteUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    note = db.query(Note).filter(Note.id == note_id, Note.user_id == current_user.id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    for field, value in note_in.model_dump(exclude_unset=True).items():
        setattr(note, field, value)
    db.commit()
    db.refresh(note)
    return note

@router.delete("/{note_id}", status_code=204)
def delete_note(
    note_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    note = db.query(Note).filter(Note.id == note_id, Note.user_id == current_user.id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(note)
    db.commit()
    return None