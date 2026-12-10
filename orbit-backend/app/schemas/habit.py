from pydantic import BaseModel
from typing import Optional

class HabitBase(BaseModel):
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    frequency: Optional[str] = "daily"
    target_count: Optional[int] = 1

class HabitCreate(HabitBase):
    pass

class HabitUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    frequency: Optional[str] = None
    target_count: Optional[int] = None
    is_active: Optional[bool] = None

class HabitOut(HabitBase):
    id: int
    user_id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True