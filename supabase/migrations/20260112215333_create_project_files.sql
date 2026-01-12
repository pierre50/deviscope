-- Create the project_files table
CREATE TABLE IF NOT EXISTS project_files (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
    -- On garde le user_id pour simplifier les politiques de sécurité (RLS)
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    type TEXT NOT NULL,
    size INTEGER, -- Taille en octets
    storage_path TEXT NOT NULL, -- Utile pour supprimer le fichier du bucket plus tard
    
    -- Metadata pour l'IA
    status TEXT DEFAULT 'pending', -- 'pending', 'analyzed', 'error'
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Index pour accélérer les recherches par projet
CREATE INDEX IF NOT EXISTS idx_project_files_project_id ON project_files(project_id);
CREATE INDEX IF NOT EXISTS idx_project_files_user_id ON project_files(user_id);

-- Trigger pour updated_at (on réutilise la fonction existante)
CREATE TRIGGER update_project_files_updated_at
    BEFORE UPDATE ON project_files
    FOR EACH ROW
    EXECUTE PROCEDURE handle_updated_at();

-- Enable RLS (Row Level Security)
ALTER TABLE project_files ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own project files
CREATE POLICY "Users can view their own project files" 
ON project_files FOR SELECT 
USING (auth.uid() = user_id);

-- Policy: Users can insert their own project files
CREATE POLICY "Users can insert their own project files" 
ON project_files FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own project files
CREATE POLICY "Users can delete their own project files" 
ON project_files FOR DELETE 
USING (auth.uid() = user_id);