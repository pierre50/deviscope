-- Create the projects table
CREATE TABLE IF NOT EXISTS projects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    -- Relation avec la table Auth de Supabase
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    category TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    
    -- Flexible JSONB column
    chat_state JSONB NOT NULL DEFAULT '{
        "currentStep": "START",
        "messages": [],
        "answers": {}
    }'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Index for the user_id for faster filtering (My Projects)
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);

-- Index for JSONB performance
CREATE INDEX IF NOT EXISTS idx_projects_chat_state ON projects USING GIN (chat_state);

-- Function and Trigger for updated_at
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_projects_updated_at
    BEFORE UPDATE ON projects
    FOR EACH ROW
    EXECUTE PROCEDURE handle_updated_at();