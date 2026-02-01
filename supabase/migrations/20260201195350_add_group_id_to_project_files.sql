-- Ajout de la colonne group_id
ALTER TABLE public.project_files 
ADD COLUMN group_id text NULL;

-- Index pour optimiser les calculs de limites par lot
CREATE INDEX IF NOT EXISTS idx_project_files_group_id 
ON public.project_files USING btree (group_id);

-- Mise à jour de la documentation de la table
COMMENT ON COLUMN public.project_files.group_id IS 'ID du groupe/lot (activeGroupId) pour la gestion des limites par catégorie';
