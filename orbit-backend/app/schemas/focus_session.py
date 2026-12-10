from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class FocusSessionBase(BaseModel):
    task_id: Optional[int] = None
    duration_minutes: Optional[int] = 25
    completed: Optional[bool] = False

class FocusSessionCreate(FocusSessionBase):
    pass

class FocusSessionOut(FocusSessionBase):
    id: int
    user_id: int
    started_at: datetime
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True