-- Ajout des colonnes de localisation
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS zip_code text,
ADD COLUMN IF NOT EXISTS region text,
ADD COLUMN IF NOT EXISTS country text DEFAULT 'France';

-- Commentaire pour l'historique
COMMENT ON COLUMN public.profiles.zip_code IS 'Code postal de l''expert pour le calcul des tarifs locaux';