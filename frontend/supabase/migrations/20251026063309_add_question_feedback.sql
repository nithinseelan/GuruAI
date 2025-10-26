-- Add question_feedback column to sessions table
ALTER TABLE public.sessions 
ADD COLUMN question_feedback JSONB DEFAULT '[]';

-- Add comment to explain the new column
COMMENT ON COLUMN public.sessions.question_feedback IS 'AI-generated feedback for each Q&A response, stored as JSON array with per-question analysis';
