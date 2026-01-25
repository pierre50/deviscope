-- Création de la table project_jobs
CREATE TABLE IF NOT EXISTS public.project_jobs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    type text NOT NULL DEFAULT 'analysis', -- type de job : analysis, simulation, etc.
    status text NOT NULL DEFAULT 'pending', -- pending, running, completed, failed
    progress int NOT NULL DEFAULT 0, -- 0 à 100
    result jsonb, -- stockage du résultat final
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- Index pour retrouver rapidement le job actif d'un projet
CREATE INDEX IF NOT EXISTS idx_project_jobs_project_id_status
ON public.project_jobs(project_id, status);
