from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class NoteBase(BaseModel):
    title: str
    content: Optional[str] = None
    folder_id: Optional[int] = None
    is_pinned: Optional[bool] = False
    is_favorite: Optional[bool] = False

class NoteCreate(NoteBase):
    pass

class NoteUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    folder_id: Optional[int] = None
    is_pinned: Optional[bool] = None
    is_favorite: Optional[bool] = None

class NoteOut(NoteBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class NoteFolderBase(BaseModel):
    name: str

class NoteFolderCreate(NoteFolderBase):
    pass

class NoteFolderOut(NoteFolderBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True