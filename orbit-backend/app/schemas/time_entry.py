from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class TimeEntryBase(BaseModel):
    project_id: Optional[int] = None
    description: Optional[str] = None
    minutes: Optional[int] = 0
    started_at: Optional[datetime] = None

class TimeEntryCreate(TimeEntryBase):
    pass

class TimeEntryOut(TimeEntryBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True