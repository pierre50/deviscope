-- 1. Mise à jour de la table PROJECTS
ALTER TABLE public.projects 
  -- Rend le user_id optionnel pour les projets commencés hors-ligne
  ALTER COLUMN user_id DROP NOT NULL,
  -- Ajoute le flag pour savoir si l'utilisateur a renommé le projet lui-même
  ADD COLUMN IF NOT EXISTS is_manual_name boolean DEFAULT false;

-- 2. Mise à jour de la table PROJECT_FILES
ALTER TABLE public.project_files
  -- Rend le user_id optionnel ici aussi
  ALTER COLUMN user_id DROP NOT NULL;

-- 3. Mise à jour des politiques RLS pour autoriser les projets sans user_id (temporaires)
-- Note: On supprime les anciennes pour éviter les conflits et on les recrée proprement
DROP POLICY IF EXISTS "Users can view their own project files" ON public.project_files;
DROP POLICY IF EXISTS "Users can insert project files" ON public.project_files;

CREATE POLICY "Allow view project files" ON public.project_files
    FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Allow insert project files" ON public.project_files
    FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);