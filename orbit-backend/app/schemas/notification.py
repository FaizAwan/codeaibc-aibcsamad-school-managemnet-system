from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class NotificationBase(BaseModel):
    title: str
    body: Optional[str] = None
    type: Optional[str] = "info"
    is_read: Optional[bool] = False

class NotificationCreate(NotificationBase):
    pass

class NotificationOut(NotificationBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True