CREATE TABLE IF NOT EXISTS project_analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id),
    
    -- Le coeur de l'analyse
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Pour le tri et l'audit
    created_at TIMESTAMPTZ DEFAULT now(),
    
    -- Index pour la performance
    CONSTRAINT fk_project FOREIGN KEY(project_id) REFERENCES projects(id)
);

-- Index pour retrouver rapidement les analyses d'un projet
CREATE INDEX idx_project_analyses_project_id ON project_analyses(project_id);
-- Index pour les stats par domaine (dans les metadata)
CREATE INDEX idx_project_analyses_domain ON project_analyses USING GIN (metadata);