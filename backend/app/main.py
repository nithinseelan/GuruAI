from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers.sessions import router as sessions_router
from .routers.uploads import router as uploads_router
import os

app = FastAPI(title="GuruAI Backend", version="0.1.0")

frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:8080")
origins = {
    frontend_origin,
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
}

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(sessions_router, prefix="/api/sessions", tags=["sessions"])
app.include_router(uploads_router, prefix="/api/uploads", tags=["uploads"])

@app.get("/health")
async def health():
    return {"status": "ok"}
