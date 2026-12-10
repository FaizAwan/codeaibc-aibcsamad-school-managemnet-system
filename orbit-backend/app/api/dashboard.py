"""Dashboard analytics endpoints."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta, timezone

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.task import Task
from app.models.event import Event
from app.models.habit import Habit
from app.models.habit_log import HabitLog
from app.models.goal import Goal
from app.models.focus_session import FocusSession
from app.models.note import Note
from app.models.document import Document

router = APIRouter()

@router.get("/summary")
def dashboard_summary(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    now = datetime.now(timezone.utc)
    today = now.date()
    week_ago = now - timedelta(days=7)

    tasks = db.query(Task).filter(Task.user_id == current_user.id)
    total_tasks = tasks.count()
    completed_tasks = tasks.filter(Task.status == "done").count()
    overdue = tasks.filter(Task.due_date < now, Task.status != "done").count()

    events_today = db.query(Event).filter(
        Event.user_id == current_user.id,
        func.date(Event.start_at) == today,
    ).count()

    habits = db.query(Habit).filter(Habit.user_id == current_user.id, Habit.is_active == True).count()

    goals = db.query(Goal).filter(Goal.user_id == current_user.id).all()
    avg_progress = sum(g.progress for g in goals) / len(goals) if goals else 0

    focus_minutes = db.query(func.coalesce(func.sum(FocusSession.duration_minutes), 0)).filter(
        FocusSession.user_id == current_user.id,
        FocusSession.started_at >= week_ago,
    ).scalar() or 0

    notes_count = db.query(Note).filter(Note.user_id == current_user.id).count()
    docs_count = db.query(Document).filter(Document.user_id == current_user.id).count()

    return {
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "overdue_tasks": overdue,
        "events_today": events_today,
        "active_habits": habits,
        "goals_count": len(goals),
        "avg_goal_progress": round(avg_progress, 1),
        "focus_minutes_this_week": focus_minutes,
        "notes_count": notes_count,
        "documents_count": docs_count,
    }

@router.get("/productivity")
def productivity(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    days = []
    for i in range(6, -1, -1):
        d = (datetime.now(timezone.utc) - timedelta(days=i)).date()
        completed = db.query(Task).filter(
            Task.user_id == current_user.id,
            Task.status == "done",
            func.date(Task.completed_at) == d,
        ).count()
        days.append({"date": d.isoformat(), "completed": completed})
    return {"days": days}