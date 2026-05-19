# Note-Taking Chatbot AI

A full-stack AI chatbot that turns multi-turn conversations into structured notes, with sharing, rich text editing, and Q&A over notes.

## Project Overview

This app lets users chat with Gemini, finalize conversations into clean notes, edit notes with a rich text editor, and share notes with view/edit access. View-only users can still ask questions about a note.

## Features

- JWT authentication (signup/login)
- AI chat with multi-turn memory
- Finalize chat to generate notes
- Rich text note editing
- Note sharing with view/edit access
- Note Q&A powered by Gemini

## Tech Stack

Frontend
- React
- Vite
- Tailwind CSS
- Axios

Backend
- FastAPI
- SQLite for local development; PostgreSQL-ready via `DATABASE_URL`
- SQLAlchemy
- JWT (python-jose)

AI
- Gemini API (google-genai)

## Project Structure

backend/
- app/ (FastAPI app, routes, models, schemas, services)
- requirements.txt
- .env

frontend/
- src/ (pages, components, api, layouts, routes, utils)
- vite.config.js
- tailwind.config.cjs

## Local Setup

Backend

1) Create and activate a virtual environment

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

2) Install dependencies

```
pip install -r requirements.txt
```

3) Run the server

```
uvicorn app.main:app --host 127.0.0.1 --port 8001
```

Frontend

1) Install dependencies

```
npm install
```

2) Start the dev server

```
npm run dev
```

## Environment Variables

Frontend (.env)

```
VITE_API_URL=http://127.0.0.1:8001
```

Backend (.env)

```
DATABASE_URL=sqlite:///./notes_ai.db
SECRET_KEY=dev-secret-change-this
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
GEMINI_API_KEY=your-gemini-key
GEMINI_MODEL=gemini-flash-lite-latest
```

## API Endpoints (Core)

Auth
- POST /auth/signup
- POST /auth/login
- GET /auth/me

Chat
- POST /chat/create
- POST /chat/{chat_id}/message
- GET /chat/{chat_id}
- POST /chat/{chat_id}/finalize

Notes
- GET /notes/
- GET /notes/{note_id}
- PUT /notes/{note_id}
- POST /notes/{note_id}/ask
- POST /notes/{note_id}/share
- GET /notes/shared-with-me

## Future Improvements

- Real-time chat
- File uploads and attachments
- Semantic search across notes
- Collaborative editing

## Architecture Notes

- FastAPI provides REST APIs with JWT auth and structured schemas.
- React communicates with the backend via Axios and stores JWT in localStorage.
- Gemini handles conversation responses, note summarization, and note Q&A.
- Sharing is managed by a join table with view/edit permissions.
