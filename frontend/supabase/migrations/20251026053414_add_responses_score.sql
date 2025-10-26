-- Add responses_score column to sessions table
ALTER TABLE public.sessions 
ADD COLUMN responses_score INTEGER CHECK (responses_score >= 0 AND responses_score <= 100);

-- Add comment to explain the new column
COMMENT ON COLUMN public.sessions.responses_score IS 'Score (0-100) for how well the teacher responded to student questions during Q&A session';
