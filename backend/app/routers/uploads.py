from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from fastapi.responses import JSONResponse
import aiofiles
import os
from pathlib import Path
from uuid import uuid4
from typing import Optional

router = APIRouter()

# Create upload directories
UPLOAD_DIR = Path("uploads")
AUDIO_DIR = UPLOAD_DIR / "audio"
VIDEO_DIR = UPLOAD_DIR / "video"
FRAMES_DIR = UPLOAD_DIR / "frames"

for directory in [UPLOAD_DIR, AUDIO_DIR, VIDEO_DIR, FRAMES_DIR]:
    directory.mkdir(exist_ok=True, parents=True)


@router.post("/upload-recording")
async def upload_recording(
    session_id: str = Form(...),
    file: UploadFile = File(...)
):
    """Upload recorded audio/video file"""
    try:
        # Validate file type
        allowed_extensions = ["webm", "mp4", "wav", "mp3", "ogg"]
        file_extension = file.filename.split(".")[-1].lower() if file.filename else "webm"
        
        if file_extension not in allowed_extensions:
            raise HTTPException(
                status_code=400, 
                detail=f"File type .{file_extension} not allowed. Allowed types: {', '.join(allowed_extensions)}"
            )
        
        # Determine if audio or video
        is_video = file_extension in ["mp4", "webm"]
        target_dir = VIDEO_DIR if is_video else AUDIO_DIR
        
        # Generate unique filename
        unique_filename = f"{session_id}_{uuid4()}.{file_extension}"
        file_path = target_dir / unique_filename
        
        # Save file
        async with aiofiles.open(file_path, 'wb') as out_file:
            content = await file.read()
            await out_file.write(content)
        
        return {
            "success": True,
            "filename": unique_filename,
            "path": str(file_path),
            "size": len(content),
            "session_id": session_id,
            "type": "video" if is_video else "audio"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


@router.get("/recording/{session_id}")
async def get_recording_info(session_id: str):
    """Get information about uploaded recording for a session"""
    try:
        # Search in both audio and video directories
        for directory, media_type in [(AUDIO_DIR, "audio"), (VIDEO_DIR, "video")]:
            for file_path in directory.glob(f"{session_id}_*"):
                stat = file_path.stat()
                return {
                    "success": True,
                    "filename": file_path.name,
                    "path": str(file_path),
                    "size": stat.st_size,
                    "type": media_type,
                    "session_id": session_id
                }
        
        raise HTTPException(status_code=404, detail="Recording not found")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/recording/{session_id}")
async def delete_recording(session_id: str):
    """Delete uploaded recording for a session"""
    try:
        deleted = False
        
        # Search and delete in both directories
        for directory in [AUDIO_DIR, VIDEO_DIR]:
            for file_path in directory.glob(f"{session_id}_*"):
                file_path.unlink()
                deleted = True
        
        if not deleted:
            raise HTTPException(status_code=404, detail="Recording not found")
        
        return {"success": True, "message": "Recording deleted"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

