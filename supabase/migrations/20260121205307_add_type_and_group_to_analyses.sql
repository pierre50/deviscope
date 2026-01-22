-- Ajout des colonnes pour la catégorisation des analyses
ALTER TABLE public.project_analyses 
ADD COLUMN IF NOT EXISTS type TEXT NOT NULL DEFAULT 'simulation',
ADD COLUMN IF NOT EXISTS group_id TEXT;

-- Contrainte pour sécuriser les types autorisés
ALTER TABLE public.project_analyses
ADD CONSTRAINT check_analysis_type 
CHECK (type IN ('simulation', 'quote_analysis', 'comparison'));

-- Index pour optimiser les performances des requêtes de ton service
CREATE INDEX IF NOT EXISTS idx_project_analyses_group_type 
ON public.project_analyses (project_id, group_id, type);