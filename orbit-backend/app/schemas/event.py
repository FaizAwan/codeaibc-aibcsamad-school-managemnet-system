from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class EventBase(BaseModel):
    title: str
    description: Optional[str] = None
    start_at: datetime
    end_at: datetime
    event_type: Optional[str] = "event"
    color: Optional[str] = "#4338CA"

class EventCreate(EventBase):
    pass

class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    start_at: Optional[datetime] = None
    end_at: Optional[datetime] = None
    event_type: Optional[str] = None
    color: Optional[str] = None

class EventOut(EventBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True