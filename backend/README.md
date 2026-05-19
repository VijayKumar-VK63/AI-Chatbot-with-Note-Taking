# Note-Taking Chatbot API (Backend)

This is the backend foundation for a FastAPI + SQLAlchemy application.

## Setup

### 1) Create and activate a virtual environment

Windows (PowerShell):

```
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

macOS/Linux:

```
python3 -m venv .venv
source .venv/bin/activate
```

### 2) Install dependencies

```
pip install -r requirements.txt
```

### 3) Configure environment variables

Create a `.env` file in the `backend` folder (already included for local dev):

```
DATABASE_URL=sqlite:///./notes_ai.db
SECRET_KEY=dev-secret-change-this
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
GEMINI_API_KEY=your-gemini-key
GEMINI_MODEL=gemini-flash-lite-latest
ENVIRONMENT=development
```

### 4) Database setup

- Local development uses SQLite by default and creates `notes_ai.db` automatically.
- For PostgreSQL, set `DATABASE_URL` to your PostgreSQL connection string.

### 5) Run the server

```
uvicorn app.main:app --host 127.0.0.1 --port 8001
```

### 6) Test the health endpoint

Open: http://127.0.0.1:8001/health

Expected response:

```
{"status": "ok"}
```
