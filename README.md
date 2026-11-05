# Appointment Chatbot - End-to-End Demo

This repo contains a simplified, end-to-end AI chatbot that supports appointment booking.
It includes a React frontend, an Express backend, and a LangChain-powered Python microservice,
plus a PostgreSQL schema for persistence.

## Architecture (High Level)

- `frontend/`: React (Vite) web app with login/signup and a polling-based chat UI.
- `backend/`: Express API providing auth, chatbot token issuance, and chat orchestration.
- `ai_service/`: FastAPI + LangChain service that manages conversation state and booking flow.
- `db/schema.sql`: PostgreSQL schema for users, chat sessions, and appointments.

## Service Boundaries

- Frontend: UI/UX and session storage. Calls backend only.
- Backend: Auth, request validation, rate limiting, chat session logging, AI service gateway.
- AI Service: Conversation memory, booking flow orchestration, LLM integration, interaction logs.
- Database: Schema only (integration point for production-ready persistence).

## Quick Start (Local)

### Backend

```
cd backend

npm install
npm run dev

```

### AI Service
```
cd ai_service
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
OPENAI_API_KEY=your_key uvicorn app:app --reload --port 8000
```

### Frontend
```
cd frontend
npm install
npm run dev
```
## API Summary

- `POST /api/auth/signup` → create user + JWT
- `POST /api/auth/login` → login + JWT
- `POST /api/chatbot/token` → short-lived chatbot token
- `POST /api/chatbot/chat` → send a message, receive assistant response
- `GET /api/chatbot/messages?sessionId=...` → polling endpoint for chat history

## Notes on AI Flow

- The AI service keeps per-session memory (LangChain `ConversationBufferMemory`).
- It extracts booking details, asks for missing fields, and confirms the booking.
- All interactions are logged to `ai_service/logs/chat_log.jsonl`.

## Security & Scalability Considerations

- JWT-based auth with short-lived chatbot token endpoint.
- Middleware for logging, validation, and rate limiting.
- Schema includes indices for common lookup paths.
- Multi-tenancy field `business_id` is available for SaaS scenarios.
