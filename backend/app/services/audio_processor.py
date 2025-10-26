import openai
from pathlib import Path
from typing import Dict, Any, List
import os
import json


class AudioProcessor:
    """Service for processing audio files with transcription and AI analysis"""
    
    def __init__(self):
        self.openai_key = os.getenv("OPENAI_API_KEY")
        if not self.openai_key:
            raise ValueError("OPENAI_API_KEY environment variable not set")
        openai.api_key = self.openai_key
    
    async def transcribe_audio(self, file_path: str) -> Dict[str, Any]:
        """
        Transcribe audio using OpenAI Whisper API
        
        Args:
            file_path: Path to the audio file
            
        Returns:
            Dictionary containing transcript text, segments, duration, and language
        """
        try:
            if not os.path.exists(file_path):
                raise FileNotFoundError(f"Audio file not found: {file_path}")
            
            # Convert WebM to MP3 if needed (Whisper works better with common formats)
            file_to_transcribe = file_path
            converted_file = None
            
            if file_path.lower().endswith('.webm'):
                import subprocess
                mp3_path = file_path.replace('.webm', '_converted.mp3')
                print(f"Converting WebM to MP3 for better compatibility...")
                
                try:
                    result = subprocess.run([
                        'ffmpeg', '-i', file_path,
                        '-vn', '-acodec', 'libmp3lame', '-ar', '44100', '-ac', '2', '-ab', '192k',
                        mp3_path, '-y'
                    ], capture_output=True, timeout=60, text=True)
                    
                    if result.returncode == 0 and os.path.exists(mp3_path):
                        file_to_transcribe = mp3_path
                        converted_file = mp3_path
                        print(f"✅ Conversion successful: {mp3_path}")
                    else:
                        print(f"⚠️ Conversion failed, using original file")
                except Exception as conv_error:
                    print(f"⚠️ Conversion error: {conv_error}, using original file")
            
            with open(file_to_transcribe, "rb") as audio_file:
                # Use Whisper API for transcription
                print(f"Transcribing with Whisper API...")
                transcript = openai.audio.transcriptions.create(
                    model="whisper-1",
                    file=audio_file,
                    response_format="verbose_json"
                )
            
            # Parse response - handle both dict and object responses
            if isinstance(transcript, dict):
                result = {
                    "text": transcript.get("text", ""),
                    "language": transcript.get("language", "en"),
                    "duration": transcript.get("duration", 0),
                    "segments": []
                }
                
                # Extract segments if available
                if "segments" in transcript:
                    result["segments"] = [
                        {
                            "text": seg.get("text", ""),
                            "start": seg.get("start", 0),
                            "end": seg.get("end", 0),
                        }
                        for seg in transcript.get("segments", [])
                    ]
            else:
                # Handle object response
                result = {
                    "text": getattr(transcript, 'text', ''),
                    "language": getattr(transcript, 'language', 'en'),
                    "duration": getattr(transcript, 'duration', 0),
                    "segments": []
                }
                
                # Extract segments if available
                if hasattr(transcript, 'segments') and transcript.segments:
                    result["segments"] = [
                        {
                            "text": getattr(seg, 'text', ''),
                            "start": getattr(seg, 'start', 0),
                            "end": getattr(seg, 'end', 0),
                        }
                        for seg in transcript.segments
                    ]
            
            print(f"✅ Transcription complete: {len(result['text'])} characters")
            return result
            
        except Exception as e:
            raise Exception(f"Transcription failed: {str(e)}")
    
    async def analyze_teaching(self, transcript: str) -> Dict[str, Any]:
        """
        Analyze teaching quality using GPT-4
        
        Args:
            transcript: The transcribed text from the teaching session
            
        Returns:
            Dictionary containing scores, strengths, and improvement areas
        """
        try:
            if not transcript or len(transcript.strip()) < 50:
                raise ValueError("Transcript too short for meaningful analysis")
            
            # Create the analysis prompt
            system_prompt = """You are an expert teaching and presentation coach with years of experience evaluating educators and professional speakers. 
            Analyze the provided teaching transcript and assess the teacher's overall presentation quality.

            Your goal is to provide a balanced, evidence-based evaluation grounded in the transcript content — focusing on both communication skill and instructional effectiveness.

            Return your response strictly as a JSON object with the following structure:
            {
                "overall_score": <number 0-100>,
                "clarity_score": <number 0-100>,
                "engagement_score": <number 0-100>,
                "pacing_score": <number 0-100>,
                "structure_score": <number 0-100>,
                "strengths": [<3-5 specific positive observations with examples>],
                "improvements": [<3-5 specific actionable suggestions tied to transcript evidence>],
                "summary": "<concise overall assessment (2-4 sentences)>"
            }

            SCORING GUIDELINES (0–100):

            - **Clarity (0–100)**: How clear and understandable the explanations are.
            - 90–100: Extremely clear; precise language, well-defined concepts, and minimal filler words.
            - 80–89: Mostly clear; occasional filler words ("like," "um," "uh") or vague phrasing but still understandable.
            - 70–79: Frequent filler words or casual speech reduce clarity and confidence.
            - 60–69: Explanations often unclear, repetitive, or filled with hesitations.
            - <60: Hard to follow; excessive fillers, fragmented phrasing, or confusing explanations.

            - **Engagement (0–100)**: How effectively the teacher maintains audience attention and interest.
            - 90–100: Highly engaging, uses energy, tone, and rhetorical variety.
            - 80–89: Generally engaging with a few flat moments.
            - 70–79: Somewhat monotonous or one-dimensional.
            - 60–69: Detached or low enthusiasm.
            - <60: Fails to engage; robotic or lifeless delivery.

            - **Pacing (0–100)**: Whether the timing and rhythm of speech support comprehension.
            - 90–100: Excellent pacing, allows processing time, no rushing or dragging.
            - 80–89: Good flow with minor inconsistencies.
            - 70–79: Occasionally too fast or slow.
            - 60–69: Frequently rushed or drawn out.
            - <60: Disorganized pacing; hard to follow or exhausting to listen to.

            - **Structure (0–100)**: How well the session is organized and logically sequenced.
            - 90–100: Clear introduction, logical flow, strong transitions, focused conclusion.
            - 80–89: Mostly structured but a few tangents.
            - 70–79: Partially disorganized or missing transitions.
            - 60–69: Unclear flow; audience may lose track.
            - <60: Disjointed or incoherent overall structure.

            - **Overall (0–100)**: Weighted average considering all dimensions. 
            Emphasize clarity and structure for teaching contexts, engagement and pacing for presentation delivery.

            EVALUATION INSTRUCTIONS:
            - Focus on *teaching and communication quality*, not punctuation errors.
            - **Negatively score frequent filler words, repeated "likes," "ums," "uhs," or overly casual phrases** — they may sound conversational but reduce professionalism and clarity.
            - Do *not* interpret filler words as signs of engagement or relatability; only genuine expressiveness, tone control, and student-centered examples count as engaging.
            - Be evidence-based — refer to patterns or moments implied in the transcript (e.g., “the speaker repeatedly rephrased key terms,” “long uninterrupted segments reduced engagement”).
            - Strengths should highlight what the teacher did *effectively* and why it worked.
            - Improvements should be *specific, constructive, and realistic* (avoid generic advice like “be clearer”).
            - The summary should synthesize the tone of the session, overall effectiveness, and potential growth areas.

            Be precise, consistent with scoring, and professional in tone."""

            
            user_prompt = f"Analyze this teaching transcript:\n\n{transcript}"
            
            response = openai.chat.completions.create(
                model="gpt-4o-mini",  # Using GPT-4o mini for cost effectiveness
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.7,
                max_tokens=2000
            )
            
            # Parse the JSON response
            analysis = json.loads(response.choices[0].message.content)
            
            # Validate the response structure
            required_keys = ["overall_score", "clarity_score", "engagement_score", 
                           "pacing_score", "structure_score", "strengths", "improvements"]
            
            for key in required_keys:
                if key not in analysis:
                    raise ValueError(f"Missing required key in analysis: {key}")
            
            return analysis
            
        except json.JSONDecodeError as e:
            raise Exception(f"Failed to parse AI response: {str(e)}")
        except Exception as e:
            raise Exception(f"Analysis failed: {str(e)}")
    
    async def generate_student_questions(self, transcript: str) -> List[Dict[str, Any]]:
        """
        Generate realistic student questions based on the lecture content
        
        Args:
            transcript: The transcribed lecture text
            
        Returns:
            List of student questions in simple, natural language
        """
        try:
            system_prompt = """You are a high school or college student listening to a lecture. 
            Based on the lecture content, generate exactly 3 realistic questions that a student would naturally ask.
            
            Guidelines for questions:
            - Use simple, conversational language (like a real student would ask)
            - Questions should show genuine curiosity or confusion about the topic
            - Mix different types: clarification questions, deeper understanding questions, application questions
            - Keep questions short and natural (no more than 15-20 words each)
            - Use phrases like "Can you explain...", "I'm confused about...", "How does this...", "What if..."
            - Make them sound like a student, not a textbook
            
            Return as JSON:
            {
                "questions": [
                    {
                        "question": "<natural student question>",
                        "type": "Clarification" | "Understanding" | "Application" | "Example",
                        "difficulty": "Beginner" | "Intermediate" | "Advanced"
                    }
                ]
            }"""
            
            response = openai.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Lecture transcript:\n\n{transcript}"}
                ],
                response_format={"type": "json_object"},
                temperature=0.8  # Higher temperature for more natural variation
            )
            
            result = json.loads(response.choices[0].message.content)
            questions = result.get("questions", [])
            
            print(f"✅ Generated {len(questions)} student questions")
            return questions
            
        except Exception as e:
            print(f"Failed to generate questions: {str(e)}")
            return []
    
    async def extract_student_questions(self, transcript: str, segments: List[Dict]) -> List[Dict[str, Any]]:
        """
        Extract and analyze student questions from the transcript
        
        Args:
            transcript: Full transcript text
            segments: List of transcript segments with timestamps
            
        Returns:
            List of student questions with teacher answers and AI reviews
        """
        try:
            system_prompt = """You are an expert teaching coach. Analyze this transcript and identify any student questions that were asked and answered.
            
            For each Q&A pair, provide:
            {
                "questions": [
                    {
                        "question": "<student question>",
                        "teacher_answer": "<teacher's response>",
                        "ai_review": "<your assessment of the answer quality>",
                        "rating": "excellent" | "good" | "needs improvement"
                    }
                ]
            }
            
            If no clear Q&A pairs are found, return {"questions": []}"""
            
            response = openai.chat.completions.create(
                model="gpt-4o-mini",  # Using GPT-4o mini for cost effectiveness
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Transcript:\n\n{transcript}"}
                ],
                response_format={"type": "json_object"},
                temperature=0.7
            )
            
            result = json.loads(response.choices[0].message.content)
            return result.get("questions", [])
            
        except Exception as e:
            print(f"Failed to extract questions: {str(e)}")
            return []
    
    async def evaluate_qa_responses(self, questions_with_answers: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Evaluate the quality of teacher responses to student questions
        
        Args:
            questions_with_answers: List of questions with teacher responses
            
        Returns:
            Dictionary containing responses score, overall feedback, and per-question feedback
        """
        try:
            if not questions_with_answers or len(questions_with_answers) == 0:
                return {
                    "responses_score": 0,
                    "responses_feedback": ["No Q&A responses to evaluate"],
                    "responses_strengths": [],
                    "responses_improvements": ["Complete the Q&A session to receive a responses score"],
                    "question_feedback": []
                }
            
            # Create evaluation prompt for overall assessment
            system_prompt = """You are an expert teaching coach evaluating how well a teacher responds to student questions.
            IMPORTANT: This is transcribed speech, so ignore punctuation, capitalization, and grammar issues. 
            Focus ONLY on teaching quality: clarity of explanations, use of examples, engagement, etc.
            
            Provide your analysis as a JSON object with the following structure:
            {
                "responses_score": <number 0-100>,
                "responses_feedback": [<3-5 specific observations about response quality>],
                "responses_strengths": [<2-4 specific positive aspects>],
                "responses_improvements": [<2-4 specific actionable suggestions>],
                "question_feedback": [
                    {
                        "question": "<the original question>",
                        "response": "<the teacher's response>",
                        "score": <0-100>,
                        "feedback": "<specific feedback for this response>",
                        "strengths": ["<strength 1>", "<strength 2>"],
                        "improvements": ["<improvement 1>", "<improvement 2>"]
                    }
                ]
            }
            
            Scoring guidelines (0-100) - IGNORE PUNCTUATION/GRAMMAR:
            - 90-100: Excellent responses - clear, accurate, engaging, well-structured
            - 80-89: Good responses - mostly clear and accurate with minor issues
            - 70-79: Adequate responses - understandable but could be improved
            - 60-69: Below average - unclear or inaccurate in places
            - 0-59: Poor responses - unclear, inaccurate, or unhelpful
            
            Focus on:
            - Clarity and accuracy of explanations
            - Use of examples and analogies
            - Engagement and enthusiasm
            - Structure and organization of responses
            - Appropriateness for student level
            - Encouragement and positive reinforcement
            - Directness in addressing the question
            - Use of teaching techniques (Socratic method, scaffolding, etc.)
            
            DO NOT penalize for:
            - Missing punctuation
            - Grammar issues
            - Capitalization problems
            - Speech transcription artifacts"""
            
            # Format the Q&A data for analysis
            qa_text = ""
            for i, qa in enumerate(questions_with_answers, 1):
                qa_text += f"Question {i}: {qa.get('question', 'N/A')}\n"
                qa_text += f"Teacher Response: {qa.get('user_answer', 'No response provided')}\n\n"
            
            user_prompt = f"Evaluate these teacher responses to student questions:\n\n{qa_text}"
            
            response = openai.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.7,
                max_tokens=2500
            )
            
            # Parse the JSON response
            evaluation = json.loads(response.choices[0].message.content)
            
            # Validate the response structure
            required_keys = ["responses_score", "responses_feedback", "responses_strengths", "responses_improvements", "question_feedback"]
            
            for key in required_keys:
                if key not in evaluation:
                    raise ValueError(f"Missing required key in Q&A evaluation: {key}")
            
            # Ensure question_feedback is a list
            if not isinstance(evaluation["question_feedback"], list):
                evaluation["question_feedback"] = []
            
            return evaluation
            
        except json.JSONDecodeError as e:
            raise Exception(f"Failed to parse Q&A evaluation response: {str(e)}")
        except Exception as e:
            raise Exception(f"Q&A evaluation failed: {str(e)}")

    async def process_complete_session(self, file_path: str) -> Dict[str, Any]:
        """
        Complete processing pipeline: transcribe + analyze + extract Q&A + generate practice questions
        
        Args:
            file_path: Path to the audio file
            
        Returns:
            Complete analysis with all metrics, feedback, and practice questions
        """
        try:
            # Step 1: Transcribe
            print(f"Transcribing audio from {file_path}...")
            transcript_data = await self.transcribe_audio(file_path)
            
            # Step 2: Analyze teaching quality
            print("Analyzing teaching quality...")
            analysis = await self.analyze_teaching(transcript_data["text"])
            
            # Step 3: Extract student questions from lecture (if any)
            print("Extracting student questions from lecture...")
            questions = await self.extract_student_questions(
                transcript_data["text"], 
                transcript_data["segments"]
            )
            
            # Step 4: Generate practice questions for Q&A session
            print("Generating practice questions for Q&A session...")
            practice_questions = await self.generate_student_questions(transcript_data["text"])
            
            # Combine all results
            return {
                "transcript": transcript_data["text"],
                "transcript_segments": transcript_data["segments"],
                "language": transcript_data["language"],
                "duration": transcript_data["duration"],
                "overall_score": analysis["overall_score"],
                "clarity_score": analysis["clarity_score"],
                "engagement_score": analysis["engagement_score"],
                "pacing_score": analysis["pacing_score"],
                "structure_score": analysis["structure_score"],
                "feedback_positive": analysis["strengths"],
                "feedback_improve": analysis["improvements"],
                "summary": analysis.get("summary", ""),
                "student_questions": questions,
                "practice_questions": practice_questions  # NEW: Questions for Q&A practice
            }
            
        except Exception as e:
            raise Exception(f"Session processing failed: {str(e)}")

