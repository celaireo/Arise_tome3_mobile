-- Create table for quiz scores
CREATE TABLE public.quiz_scores (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  quiz_type text NOT NULL,
  score integer NOT NULL,
  total_questions integer NOT NULL,
  percentage numeric(5,2) NOT NULL,
  completed_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.quiz_scores ENABLE ROW LEVEL SECURITY;

-- Users can view their own scores
CREATE POLICY "Users can view their own scores"
ON public.quiz_scores
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own scores
CREATE POLICY "Users can insert their own scores"
ON public.quiz_scores
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create index for faster lookups
CREATE INDEX idx_quiz_scores_user_id ON public.quiz_scores(user_id);
CREATE INDEX idx_quiz_scores_quiz_type ON public.quiz_scores(quiz_type);