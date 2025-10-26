from fastapi import APIRouter, HTTPException, Header, BackgroundTasks
from ..core.supabase import get_supabase
from ..models.schemas import SessionCreate, SessionOut, StatusUpdate, FeedbackIn
from ..services.audio_processor import AudioProcessor
from typing import Any
from pathlib import Path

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


@router.post("/{session_id}/process")
async def process_session(
    session_id: str,
    background_tasks: BackgroundTasks,
    authorization: str | None = Header(default=None)
) -> Any:
    """
    Process a recorded session with AI analysis
    
    This endpoint:
    1. Finds the uploaded recording for the session
    2. Transcribes the audio using Whisper
    3. Analyzes teaching quality with GPT-4
    4. Extracts student Q&A
    5. Updates the session in the database
    """
    try:
        # Find the recording file
        upload_base = Path("uploads")
        audio_dir = upload_base / "audio"
        video_dir = upload_base / "video"
        
        file_path = None
        for directory in [audio_dir, video_dir]:
            for path in directory.glob(f"{session_id}_*"):
                file_path = str(path)
                break
            if file_path:
                break
        
        if not file_path:
            raise HTTPException(
                status_code=404, 
                detail=f"No recording found for session {session_id}"
            )
        
        # Initialize processor
        processor = AudioProcessor()
        
        # Process the session
        print(f"Processing session {session_id} from {file_path}...")
        analysis = await processor.process_complete_session(file_path)
        
        # Update database with results
        sb = get_supabase()
        if authorization and authorization.lower().startswith("bearer "):
            token = authorization.split(" ", 1)[1]
            sb.postgrest.auth(token)
        
        update_data = {
            "status": "completed",
            "overall_score": analysis["overall_score"],
            "clarity_score": analysis["clarity_score"],
            "engagement_score": analysis["engagement_score"],
            "pacing_score": analysis["pacing_score"],
            "structure_score": analysis["structure_score"],
            "feedback_positive": analysis["feedback_positive"],
            "feedback_improve": analysis["feedback_improve"],
            "student_questions": analysis["student_questions"],
            "practice_questions": analysis.get("practice_questions", []),
            "transcript": analysis.get("transcript", "")  # Store the transcript
        }
        
        res = sb.table(table_sessions).update(update_data).eq("id", session_id).execute()
        
        if not res.data:
            raise HTTPException(status_code=400, detail="Failed to update session")
        
        return {
            "success": True,
            "message": "Session processed successfully",
            "data": res.data[0],
            "analysis_summary": {
                "overall_score": analysis["overall_score"],
                "transcript_length": len(analysis["transcript"]),
                "duration": analysis.get("duration", 0),
                "questions_found": len(analysis["student_questions"]),
                "practice_questions_generated": len(analysis.get("practice_questions", []))
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")


@router.get("/{session_id}/transcript")
async def get_transcript(
    session_id: str,
    authorization: str | None = Header(default=None)
) -> Any:
    """Get the transcript for a processed session"""
    try:
        # Find the recording and check if transcript exists
        upload_base = Path("uploads")
        audio_dir = upload_base / "audio"
        video_dir = upload_base / "video"
        
        file_path = None
        for directory in [audio_dir, video_dir]:
            for path in directory.glob(f"{session_id}_*"):
                file_path = str(path)
                break
            if file_path:
                break
        
        if not file_path:
            raise HTTPException(status_code=404, detail="Recording not found")
        
        # Check if transcript file exists
        transcript_path = Path(file_path).with_suffix('.transcript.txt')
        
        if transcript_path.exists():
            with open(transcript_path, 'r') as f:
                transcript = f.read()
            return {"transcript": transcript, "cached": True}
        
        # If not cached, generate it
        processor = AudioProcessor()
        transcript_data = await processor.transcribe_audio(file_path)
        
        # Cache for future use
        with open(transcript_path, 'w') as f:
            f.write(transcript_data["text"])
        
        return {
            "transcript": transcript_data["text"],
            "segments": transcript_data["segments"],
            "cached": False
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{session_id}/qa-answers")
async def save_qa_answers(
    session_id: str,
    payload: dict,
    authorization: str | None = Header(default=None)
) -> Any:
    """
    Save the user's answers to practice questions and evaluate responses
    
    This endpoint saves what the user said when answering each practice question
    during the Q&A session, then evaluates the quality of responses and updates scores.
    """
    try:
        questions_with_answers = payload.get("questions_with_answers", [])
        
        if not questions_with_answers:
            raise HTTPException(status_code=400, detail="No answers provided")
        
        sb = get_supabase()
        if authorization and authorization.lower().startswith("bearer "):
            token = authorization.split(" ", 1)[1]
            sb.postgrest.auth(token)
        
        # Evaluate Q&A responses using AI
        from app.services.audio_processor import AudioProcessor
        processor = AudioProcessor()
        
        print(f"🤖 Evaluating Q&A responses for session {session_id}...")
        qa_evaluation = await processor.evaluate_qa_responses(questions_with_answers)
        
        # Get current session data to calculate new overall score
        session_data = sb.table(table_sessions).select(
            "overall_score, clarity_score, engagement_score, pacing_score, structure_score"
        ).eq("id", session_id).single().execute()
        
        if not session_data.data:
            raise HTTPException(status_code=404, detail="Session not found")
        
        # Calculate new overall score (weighted average including responses)
        # Original scores: clarity, engagement, pacing, structure (25% each)
        # New calculation: original scores (20% each) + responses (20%)
        current_scores = session_data.data
        original_avg = (
            (current_scores.get("clarity_score", 0) or 0) +
            (current_scores.get("engagement_score", 0) or 0) +
            (current_scores.get("pacing_score", 0) or 0) +
            (current_scores.get("structure_score", 0) or 0)
        ) / 4
        
        # Calculate responses score as average of individual question scores, rounded to nearest multiple of 5
        question_feedback = qa_evaluation.get("question_feedback", [])
        if question_feedback and len(question_feedback) > 0:
            # Calculate average of individual question scores
            individual_scores = [q.get("score", 0) for q in question_feedback if isinstance(q.get("score"), (int, float))]
            if individual_scores:
                raw_average = sum(individual_scores) / len(individual_scores)
                # Round to nearest multiple of 5
                responses_score = int(round(raw_average / 5) * 5)
                print(f"📊 Individual Q&A scores: {individual_scores}")
                print(f"📊 Raw average: {raw_average:.1f}%")
                print(f"📊 Rounded to multiple of 5: {responses_score}%")
            else:
                responses_score = qa_evaluation.get("responses_score", 0)
                print(f"📊 No valid individual scores found, using overall: {responses_score}%")
        else:
            responses_score = qa_evaluation.get("responses_score", 0)
            print(f"📊 No question feedback found, using overall: {responses_score}%")
        
        # New overall score: 80% original average + 20% responses score
        new_overall_score = int((original_avg * 0.8) + (responses_score * 0.2))
        
        # Update the database with Q&A answers, responses score, new overall score, and question feedback
        update_data = {
            "practice_questions": questions_with_answers,
            "responses_score": responses_score,
            "overall_score": new_overall_score
        }
        
        # Store question feedback separately for easy access
        if "question_feedback" in qa_evaluation:
            update_data["question_feedback"] = qa_evaluation["question_feedback"]
        
        res = sb.table(table_sessions).update(update_data).eq("id", session_id).execute()
        
        if not res.data:
            raise HTTPException(status_code=400, detail="Failed to save answers and update scores")
        
        print(f"✅ Saved {len(questions_with_answers)} Q&A answers and updated scores for session {session_id}")
        print(f"📊 Responses Score: {responses_score}% | New Overall Score: {new_overall_score}%")
        
        return {
            "success": True,
            "message": "Answers saved and responses evaluated successfully",
            "answers_count": len(questions_with_answers),
            "responses_score": responses_score,
            "new_overall_score": new_overall_score,
            "evaluation": {
                "responses_feedback": qa_evaluation["responses_feedback"],
                "responses_strengths": qa_evaluation["responses_strengths"],
                "responses_improvements": qa_evaluation["responses_improvements"]
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save answers and evaluate responses: {str(e)}")


@router.get("/{session_id}/questions")
async def generate_questions(
    session_id: str,
    authorization: str | None = Header(default=None)
) -> Any:
    """
    Get student questions for practice
    
    This endpoint:
    1. First checks if questions were already generated during processing
    2. If found, returns cached questions
    3. Otherwise, generates new questions from the transcript
    """
    try:
        # First, check if questions were already generated during processing
        sb = get_supabase()
        if authorization and authorization.lower().startswith("bearer "):
            token = authorization.split(" ", 1)[1]
            sb.postgrest.auth(token)
        
        session_data = sb.table(table_sessions).select("practice_questions").eq("id", session_id).single().execute()
        
        if session_data.data and session_data.data.get("practice_questions"):
            # Return cached questions
            print(f"✅ Returning {len(session_data.data['practice_questions'])} cached practice questions")
            return {
                "success": True,
                "session_id": session_id,
                "questions": session_data.data["practice_questions"],
                "total_questions": len(session_data.data["practice_questions"]),
                "cached": True
            }
        
        # If not cached, generate them now
        print("⚠️ No cached questions found, generating now...")
        upload_base = Path("uploads")
        audio_dir = upload_base / "audio"
        video_dir = upload_base / "video"
        
        file_path = None
        for directory in [audio_dir, video_dir]:
            for path in directory.glob(f"{session_id}_*"):
                file_path = str(path)
                break
            if file_path:
                break
        
        if not file_path:
            raise HTTPException(status_code=404, detail="Recording not found")
        
        # Check if transcript exists
        transcript_path = Path(file_path).with_suffix('.transcript.txt')
        
        if transcript_path.exists():
            with open(transcript_path, 'r') as f:
                transcript = f.read()
        else:
            # Generate transcript if it doesn't exist
            processor = AudioProcessor()
            transcript_data = await processor.transcribe_audio(file_path)
            transcript = transcript_data["text"]
            
            # Cache the transcript
            with open(transcript_path, 'w') as f:
                f.write(transcript)
        
        # Generate student questions
        processor = AudioProcessor()
        questions = await processor.generate_student_questions(transcript)
        
        # Store them in the database for next time
        sb.table(table_sessions).update({"practice_questions": questions}).eq("id", session_id).execute()
        
        return {
            "success": True,
            "session_id": session_id,
            "questions": questions,
            "total_questions": len(questions),
            "cached": False
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate questions: {str(e)}")
