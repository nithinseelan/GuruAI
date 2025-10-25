from fastapi import APIRouter, HTTPException, Header
from ..core.supabase import get_supabase
from ..models.schemas import SessionCreate, SessionOut, StatusUpdate, FeedbackIn
from typing import Any

router = APIRouter()

table_sessions = "sessions"
table_feedback = "session_feedback"

@router.post("/", response_model=SessionOut)
def create_session(payload: SessionCreate, authorization: str | None = Header(default=None)) -> Any:
    sb = get_supabase()
    # Use user JWT for RLS if provided
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1]
        sb.postgrest.auth(token)
    data = {
        "title": payload.title,
        "class_id": payload.class_id,
        "status": payload.status,
        "user_id": payload.user_id,
    }
    res = sb.table(table_sessions).insert(data).execute()
    if not res.data:
        raise HTTPException(status_code=400, detail="Failed to create session")
    return res.data[0]

@router.get("/{session_id}", response_model=SessionOut)
def get_session(session_id: str, authorization: str | None = Header(default=None)) -> Any:
    sb = get_supabase()
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1]
        sb.postgrest.auth(token)
    res = sb.table(table_sessions).select("*").eq("id", session_id).single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Session not found")
    return res.data

@router.patch("/{session_id}/status", response_model=SessionOut)
def update_status(session_id: str, update: StatusUpdate, authorization: str | None = Header(default=None)) -> Any:
    sb = get_supabase()
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1]
        sb.postgrest.auth(token)
    update_payload = {"status": update.status}
    if update.extra:
        update_payload.update(update.extra)
    res = (
        sb.table(table_sessions)
        .update(update_payload)
        .eq("id", session_id)
        .execute()
    )
    if not res.data:
        raise HTTPException(status_code=400, detail="Failed to update status")
    return res.data[0]

@router.post("/{session_id}/feedback")
def add_feedback(session_id: str, feedback: FeedbackIn, authorization: str | None = Header(default=None)) -> Any:
    sb = get_supabase()
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1]
        sb.postgrest.auth(token)
    data = {
        "session_id": session_id,
        "overall_score": feedback.overall_score,
        "feedback_text": feedback.feedback_text,
    }
    res = sb.table(table_feedback).insert(data).execute()
    if not res.data:
        raise HTTPException(status_code=400, detail="Failed to add feedback")
    return {"ok": True, "id": res.data[0].get("id")}
