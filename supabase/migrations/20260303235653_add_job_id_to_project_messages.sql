-- Ajout job_id sur project_messages (sans FK — job_id est un identifiant externe Bull/Redis)
ALTER TABLE public.project_messages
ADD COLUMN job_id text;

CREATE INDEX idx_project_messages_job_id ON public.project_messages(job_id);

-- Suppression colonne messages jsonb sur project_jobs
ALTER TABLE public.project_jobs
DROP COLUMN IF EXISTS messages;

-- Suppression fonction append_job_message devenue inutile
DROP FUNCTION IF EXISTS public.append_job_message(text, jsonb);