from pydantic import BaseModel, Field
from typing import Optional, Literal, Dict, Any

class SessionCreate(BaseModel):
    title: str
    class_id: Optional[str] = None
    user_id: Optional[str] = None
    status: Literal["draft", "recording", "completed"] = "draft"

class SessionOut(BaseModel):
    id: str
    title: str
    class_id: Optional[str] = None
    status: Literal["draft", "recording", "completed"]
    created_at: Optional[str] = None

class StatusUpdate(BaseModel):
    status: Literal["draft", "recording", "completed"]
    extra: Optional[Dict[str, Any]] = None

class FeedbackIn(BaseModel):
    overall_score: Optional[int] = Field(default=None, ge=0, le=100)
    feedback_text: Optional[str] = None
