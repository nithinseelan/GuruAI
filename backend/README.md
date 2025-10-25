# GuruAI Backend (FastAPI)

This is the FastAPI backend that proxies data access to Supabase and exposes clean REST endpoints for the frontend.

## Setup

1. Create a `.env` file in `backend/` with:

```
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
# or use SUPABASE_ANON_KEY if you prefer a restricted key
BACKEND_HOST=0.0.0.0
BACKEND_PORT=8000
FRONTEND_ORIGIN=http://localhost:5173
```

2. Install dependencies:

```
pip install -r requirements.txt
```

3. Run the dev server:

```
uvicorn app.main:app --reload --host ${BACKEND_HOST:-0.0.0.0} --port ${BACKEND_PORT:-8000}
```

## API Endpoints

- POST /api/sessions
- GET /api/sessions/{id}
- PATCH /api/sessions/{id}/status
- POST /api/sessions/{id}/feedback

These mirror the existing frontend Supabase usage but centralize data access on the server.
