"""Habit and habit log endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.habit import Habit
from app.models.habit_log import HabitLog
from app.schemas.habit import HabitCreate, HabitUpdate, HabitOut

router = APIRouter()

@router.get("/", response_model=List[HabitOut])
def list_habits(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    q = db.query(Habit).filter(Habit.user_id == current_user.id)
    if is_active is not None:
        q = q.filter(Habit.is_active == is_active)
    return q.order_by(Habit.created_at.desc()).all()

@router.post("/", response_model=HabitOut, status_code=201)
def create_habit(
    habit_in: HabitCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    habit = Habit(
        user_id=current_user.id,
        name=habit_in.name,
        description=habit_in.description,
        category=habit_in.category,
        frequency=habit_in.frequency,
        target_count=habit_in.target_count,
    )
    db.add(habit)
    db.commit()
    db.refresh(habit)
    return habit

@router.get("/{habit_id}", response_model=HabitOut)
def get_habit(
    habit_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    habit = db.query(Habit).filter(Habit.id == habit_id, Habit.user_id == current_user.id).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    return habit

@router.put("/{habit_id}", response_model=HabitOut)
def update_habit(
    habit_id: int,
    habit_in: HabitUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    habit = db.query(Habit).filter(Habit.id == habit_id, Habit.user_id == current_user.id).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    for field, value in habit_in.model_dump(exclude_unset=True).items():
        setattr(habit, field, value)
    db.commit()
    db.refresh(habit)
    return habit

@router.delete("/{habit_id}", status_code=204)
def delete_habit(
    habit_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    habit = db.query(Habit).filter(Habit.id == habit_id, Habit.user_id == current_user.id).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    db.delete(habit)
    db.commit()
    return None

@router.post("/{habit_id}/log", status_code=201)
def log_habit(
    habit_id: int,
    date: str,
    completed: bool = True,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    habit = db.query(Habit).filter(Habit.id == habit_id, Habit.user_id == current_user.id).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    log = db.query(HabitLog).filter(HabitLog.habit_id == habit_id, HabitLog.date == date).first()
    if log:
        log.completed = completed
    else:
        log = HabitLog(habit_id=habit_id, date=date, completed=completed)
        db.add(log)
    db.commit()
    return {"status": "logged"}

@router.get("/{habit_id}/logs")
def get_habit_logs(
    habit_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    habit = db.query(Habit).filter(Habit.id == habit_id, Habit.user_id == current_user.id).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    return db.query(HabitLog).filter(HabitLog.habit_id == habit_id).all()