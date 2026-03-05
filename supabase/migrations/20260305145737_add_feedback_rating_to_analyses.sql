ALTER TABLE public.project_analyses
ADD COLUMN feedback_rating SMALLINT DEFAULT NULL
CONSTRAINT check_feedback_rating CHECK (feedback_rating IN (0, 1));