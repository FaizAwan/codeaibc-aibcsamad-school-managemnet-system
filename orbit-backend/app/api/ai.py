"""AI assistant endpoints with modular provider architecture."""
import os, json
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict, Any

from app.core.config import settings
from app.api.deps import get_current_user

router = APIRouter()

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    mode: Optional[str] = "assistant"
    conversation_id: Optional[str] = None
    history: Optional[List[ChatMessage]] = None

class ChatResponse(BaseModel):
    response: str
    conversation_id: str
    mode: str
    provider: str

def _mock_ai(message: str, mode: str, history: List[ChatMessage] | None = None) -> str:
    """Graceful demo AI when no real provider is configured."""
    lower = message.lower()
    if mode == "task":
        if any(w in lower for w in ["create", "add", "new"]):
            return "I can help you create a task. Please tell me the title, due date, and priority, or say 'create task: [title] due [date] priority [high/medium/low]'."
        return "What task would you like me to create? Include a title and optional due date."
    if mode == "schedule":
        return "I can suggest a daily schedule. Tell me your waking hours, fixed commitments, and what you want to focus on today."
    if mode == "document":
        return "Upload a document and I can summarize it, answer questions about it, or extract action items."
    if mode == "goal":
        return "Tell me your goal and target date, and I'll break it into milestones and suggest a weekly plan."
    if mode == "habit":
        return "I can recommend habits based on your goals. What area do you want to improve—health, learning, work, or wellbeing?"
    if mode == "coach":
        return "Based on your recent activity, I recommend focusing on one high-priority task at a time and taking a 5-minute break every 25 minutes."
    if any(w in lower for w in ["hello", "hi", "hey"]):
        return "Hello! I'm your ORBIT AI assistant. Ask me about tasks, schedules, goals, habits, documents, or productivity coaching."
    return f"I received your message: '{message}'. I'm running in demo mode. Configure OPENAI_API_KEY or ANTHROPIC_API_KEY for real AI responses."

def _openai_chat(message: str, mode: str, history: List[ChatMessage] | None = None) -> str:
    try:
        from openai import OpenAI
    except Exception:
        return _mock_ai(message, mode, history)
    api_key = settings.OPENAI_API_KEY or os.getenv("OPENAI_API_KEY")
    if not api_key:
        return _mock_ai(message, mode, history)
    try:
        client = OpenAI(api_key=api_key)
        system_prompt = {
            "assistant": "You are ORBIT, a helpful personal productivity assistant. Be concise and action-oriented.",
            "task": "You help users create and break down tasks. Extract title, due date, and priority from natural language.",
            "schedule": "You help users build daily and weekly schedules. Suggest time blocks and detect conflicts.",
            "document": "You summarize documents and answer questions about uploaded content.",
            "goal": "You help users define goals, break them into milestones, and suggest weekly plans.",
            "habit": "You recommend habits and track consistency. Suggest small, achievable habits.",
            "coach": "You are a productivity coach. Give practical, encouraging advice based on user data.",
        }.get(mode, system_prompt["assistant"])
        messages = [{"role": "system", "content": system_prompt}]
        if history:
            for h in history[-10:]:
                messages.append({"role": h.role, "content": h.content})
        messages.append({"role": "user", "content": message})
        resp = client.chat.completions.create(model="gpt-3.5-turbo", messages=messages, temperature=0.7)
        return resp.choices[0].message.content or _mock_ai(message, mode, history)
    except Exception:
        return _mock_ai(message, mode, history)

def _anthropic_chat(message: str, mode: str, history: List[ChatMessage] | None = None) -> str:
    try:
        import anthropic
    except Exception:
        return _mock_ai(message, mode, history)
    api_key = settings.ANTHROPIC_API_KEY or os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        return _mock_ai(message, mode, history)
    try:
        client = anthropic.Anthropic(api_key=api_key)
        system_prompt = {
            "assistant": "You are ORBIT, a helpful personal productivity assistant. Be concise and action-oriented.",
            "task": "You help users create and break down tasks. Extract title, due date, and priority from natural language.",
            "schedule": "You help users build daily and weekly schedules. Suggest time blocks and detect conflicts.",
            "document": "You summarize documents and answer questions about uploaded content.",
            "goal": "You help users define goals, break them into milestones, and suggest weekly plans.",
            "habit": "You recommend habits and track consistency. Suggest small, achievable habits.",
            "coach": "You are a productivity coach. Give practical, encouraging advice based on user data.",
        }.get(mode, system_prompt["assistant"])
        hist = ""
        if history:
            for h in history[-10:]:
                hist += f"\n{h.role}: {h.content}"
        resp = client.messages.create(
            model="claude-3-haiku-20240307",
            max_tokens=500,
            system=system_prompt,
            messages=[{"role": "user", "content": hist + "\nuser: " + message}],
        )
        return resp.content[0].text if resp.content else _mock_ai(message, mode, history)
    except Exception:
        return _mock_ai(message, mode, history)

def generate_ai_response(message: str, mode: str, history: List[ChatMessage] | None = None) -> tuple[str, str]:
    provider = settings.AI_PROVIDER or "mock"
    if provider == "openai":
        return _openai_chat(message, mode, history), "openai"
    if provider == "anthropic":
        return _anthropic_chat(message, mode, history), "anthropic"
    return _mock_ai(message, mode, history), "mock"

@router.post("/chat", response_model=ChatResponse)
def chat(
    req: ChatRequest,
    current_user = Depends(get_current_user),
):
    response, provider = generate_ai_response(req.message, req.mode, req.history)
    conv_id = req.conversation_id or f"conv-{current_user.id}-{abs(hash(req.message)) % 10000}"
    return ChatResponse(response=response, conversation_id=conv_id, mode=req.mode, provider=provider)

@router.get("/modes")
def ai_modes():
    return {
        "modes": [
            {"id": "assistant", "label": "Assistant", "description": "General conversation and help"},
            {"id": "task", "label": "Task Creator", "description": "Create tasks from natural language"},
            {"id": "schedule", "label": "Smart Planner", "description": "Generate daily schedules"},
            {"id": "document", "label": "Document Reader", "description": "Summarize and query documents"},
            {"id": "goal", "label": "Goal Planner", "description": "Break goals into milestones"},
            {"id": "habit", "label": "Habit Coach", "description": "Recommend and track habits"},
            {"id": "coach", "label": "Productivity Coach", "description": "Personalized productivity advice"},
        ],
        "provider": settings.AI_PROVIDER or "mock",
    }