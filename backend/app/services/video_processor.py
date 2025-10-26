import cv2
import os
from pathlib import Path
from typing import List, Dict, Any, Optional
import base64
import openai


class VideoProcessor:
    """Service for processing video files with frame extraction and analysis"""
    
    def __init__(self):
        self.openai_key = os.getenv("OPENAI_API_KEY")
        if self.openai_key:
            openai.api_key = self.openai_key
    
    def extract_frames(
        self, 
        video_path: str, 
        interval: int = 30,
        max_frames: int = 20
    ) -> List[str]:
        """
        Extract frames from video at specified intervals
        
        Args:
            video_path: Path to the video file
            interval: Extract one frame every N seconds
            max_frames: Maximum number of frames to extract
            
        Returns:
            List of paths to extracted frame images
        """
        try:
            if not os.path.exists(video_path):
                raise FileNotFoundError(f"Video file not found: {video_path}")
            
            # Create frames directory
            frames_dir = Path("uploads/frames")
            frames_dir.mkdir(exist_ok=True, parents=True)
            
            # Get video name for organizing frames
            video_name = Path(video_path).stem
            session_frames_dir = frames_dir / video_name
            session_frames_dir.mkdir(exist_ok=True)
            
            # Open video
            cap = cv2.VideoCapture(video_path)
            
            if not cap.isOpened():
                raise Exception("Failed to open video file")
            
            fps = cap.get(cv2.CAP_PROP_FPS)
            if fps == 0:
                raise Exception("Unable to determine video FPS")
            
            frame_interval = int(fps * interval)
            
            frames = []
            frame_count = 0
            extracted_count = 0
            
            while cap.isOpened() and extracted_count < max_frames:
                ret, frame = cap.read()
                if not ret:
                    break
                
                # Extract frame at intervals
                if frame_count % frame_interval == 0:
                    frame_path = session_frames_dir / f"frame_{extracted_count:04d}.jpg"
                    cv2.imwrite(str(frame_path), frame)
                    frames.append(str(frame_path))
                    extracted_count += 1
                
                frame_count += 1
            
            cap.release()
            
            print(f"Extracted {len(frames)} frames from video")
            return frames
            
        except Exception as e:
            raise Exception(f"Frame extraction failed: {str(e)}")
    
    def get_video_metadata(self, video_path: str) -> Dict[str, Any]:
        """
        Extract metadata from video file
        
        Args:
            video_path: Path to the video file
            
        Returns:
            Dictionary containing video metadata
        """
        try:
            cap = cv2.VideoCapture(video_path)
            
            if not cap.isOpened():
                raise Exception("Failed to open video file")
            
            metadata = {
                "fps": cap.get(cv2.CAP_PROP_FPS),
                "frame_count": int(cap.get(cv2.CAP_PROP_FRAME_COUNT)),
                "width": int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)),
                "height": int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)),
                "duration_seconds": 0
            }
            
            if metadata["fps"] > 0:
                metadata["duration_seconds"] = metadata["frame_count"] / metadata["fps"]
            
            cap.release()
            
            return metadata
            
        except Exception as e:
            raise Exception(f"Failed to extract video metadata: {str(e)}")
    
    async def analyze_visual_presence(self, frame_paths: List[str]) -> Dict[str, Any]:
        """
        Analyze teacher's visual presence using OpenAI Vision API
        
        Args:
            frame_paths: List of paths to frame images
            
        Returns:
            Analysis of body language, presence, and visual engagement
        """
        try:
            if not self.openai_key:
                return {
                    "available": False,
                    "message": "OpenAI API key not configured for visual analysis"
                }
            
            # Sample a few frames for analysis (to manage API costs)
            sample_size = min(5, len(frame_paths))
            sample_frames = frame_paths[::len(frame_paths)//sample_size][:sample_size]
            
            # Encode frames to base64
            encoded_frames = []
            for frame_path in sample_frames:
                with open(frame_path, "rb") as image_file:
                    encoded_string = base64.b64encode(image_file.read()).decode('utf-8')
                    encoded_frames.append(encoded_string)
            
            # Analyze with GPT-4 Vision
            messages = [
                {
                    "role": "system",
                    "content": """You are an expert in analyzing teacher presence and body language during presentations. 
                    Analyze these video frames from a teaching session and provide feedback on:
                    1. Body language and posture
                    2. Eye contact and engagement with camera/audience
                    3. Gestures and expressiveness
                    4. Overall presence and confidence
                    5. Visual aids or materials usage
                    
                    Provide constructive feedback in JSON format:
                    {
                        "presence_score": <0-100>,
                        "body_language_notes": "<observations>",
                        "engagement_notes": "<observations>",
                        "recommendations": ["<actionable suggestions>"]
                    }"""
                },
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": "Analyze these frames from a teaching presentation:"
                        }
                    ] + [
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/jpeg;base64,{frame}"
                            }
                        }
                        for frame in encoded_frames
                    ]
                }
            ]
            
            response = openai.chat.completions.create(
                model="gpt-4-vision-preview",
                messages=messages,
                max_tokens=1000
            )
            
            # Parse response (would need proper JSON parsing in production)
            analysis_text = response.choices[0].message.content
            
            return {
                "available": True,
                "analysis": analysis_text,
                "frames_analyzed": len(sample_frames)
            }
            
        except Exception as e:
            print(f"Visual analysis failed: {str(e)}")
            return {
                "available": False,
                "error": str(e)
            }
    
    async def process_video(
        self, 
        video_path: str,
        extract_audio: bool = True
    ) -> Dict[str, Any]:
        """
        Complete video processing pipeline
        
        Args:
            video_path: Path to the video file
            extract_audio: Whether to extract audio for transcription
            
        Returns:
            Complete video analysis
        """
        try:
            print(f"Processing video from {video_path}...")
            
            # Get metadata
            metadata = self.get_video_metadata(video_path)
            
            # Extract frames
            frames = self.extract_frames(video_path, interval=30, max_frames=20)
            
            # Analyze visual presence if API available
            visual_analysis = await self.analyze_visual_presence(frames)
            
            result = {
                "metadata": metadata,
                "frames_extracted": len(frames),
                "frame_paths": frames,
                "visual_analysis": visual_analysis
            }
            
            # Extract audio if requested
            if extract_audio:
                audio_path = self._extract_audio(video_path)
                result["audio_path"] = audio_path
            
            return result
            
        except Exception as e:
            raise Exception(f"Video processing failed: {str(e)}")
    
    def _extract_audio(self, video_path: str) -> str:
        """
        Extract audio from video file using ffmpeg
        
        Args:
            video_path: Path to the video file
            
        Returns:
            Path to extracted audio file
        """
        try:
            import ffmpeg
            
            video_name = Path(video_path).stem
            audio_path = Path("uploads/audio") / f"{video_name}.mp3"
            audio_path.parent.mkdir(exist_ok=True, parents=True)
            
            # Use ffmpeg to extract audio
            stream = ffmpeg.input(video_path)
            stream = ffmpeg.output(stream, str(audio_path), acodec='libmp3lame', audio_bitrate='192k')
            ffmpeg.run(stream, overwrite_output=True, quiet=True)
            
            return str(audio_path)
            
        except Exception as e:
            print(f"Audio extraction failed: {str(e)}")
            return ""
    
    def cleanup_frames(self, session_id: str):
        """
        Delete extracted frames for a session to save disk space
        
        Args:
            session_id: The session ID
        """
        try:
            frames_dir = Path("uploads/frames")
            for session_dir in frames_dir.glob(f"{session_id}_*"):
                if session_dir.is_dir():
                    for frame in session_dir.glob("*.jpg"):
                        frame.unlink()
                    session_dir.rmdir()
        except Exception as e:
            print(f"Frame cleanup failed: {str(e)}")

