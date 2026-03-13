-- Lien permanent analyse → fichier source (nullable : les analyses depuis le chat n'ont pas de fichier unique)
-- status : 'done' par défaut pour toutes les analyses existantes
ALTER TABLE project_analyses
  ADD COLUMN IF NOT EXISTS file_id UUID REFERENCES project_files(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'done'
    CONSTRAINT project_analyses_status_check CHECK (status IN ('pending', 'processing', 'done', 'error'));

-- Lien temporaire job → analyse pré-créée (pour que le worker sache quelle analyse mettre à jour)
ALTER TABLE project_jobs
  ADD COLUMN IF NOT EXISTS analysis_id UUID REFERENCES project_analyses(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_project_analyses_file_id ON project_analyses(file_id);
CREATE INDEX IF NOT EXISTS idx_project_jobs_analysis_id ON project_jobs(analysis_id);
