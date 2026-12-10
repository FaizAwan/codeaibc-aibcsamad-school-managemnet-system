from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class DocumentOut(BaseModel):
    id: int
    filename: str
    original_name: str
    content_type: Optional[str] = None
    file_size: Optional[int] = None
    summary: Optional[str] = None
    status: str
    created_at: datetime

    class Config:
        from_attributes = True