-- Ajout de la colonne messages à project_jobs
ALTER TABLE public.project_jobs
ADD COLUMN messages jsonb NOT NULL DEFAULT '[]'::jsonb;

-- Fonction pour append atomique sans read+write
CREATE OR REPLACE FUNCTION public.append_job_message(
    p_job_id text,
    p_message jsonb
)
RETURNS void
LANGUAGE sql
AS $$
    UPDATE public.project_jobs
    SET
        messages = messages || jsonb_build_array(p_message),
        updated_at = now()
    WHERE job_id = p_job_id;
$$;