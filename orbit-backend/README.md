# ORBIT Backend

AI-powered personal organizer backend built with FastAPI, SQLAlchemy, PostgreSQL, and Alembic.

## Quick start

```bash
# 1. Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Copy environment variables and edit them
cp .env.example .env
# Edit .env with your database URL and secret key

# 4. Start PostgreSQL and create the database
# createdb orbit   (or use your preferred PostgreSQL client)

# 5. Run database migrations
alembic upgrade head

# 6. Run the server
uvicorn app.main:app --reload
```

API docs: http://localhost:8000/docs

## Demo credentials

Register a new account via `POST /api/v1/auth/register`, then log in via `POST /api/v1/auth/login`.
Use the returned `access_token` as a Bearer token in the `Authorization` header for protected endpoints.

## AI provider

Set `AI_PROVIDER=mock` (default) for demo responses without an API key.  
Set `AI_PROVIDER=openai` or `AI_PROVIDER=anthropic` and provide the corresponding `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` for real AI responses.