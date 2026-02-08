-- 1. Activer l'extension PostGIS (indispensable pour la géo)
CREATE EXTENSION IF NOT EXISTS postgis;

-- 2. Création de la table
CREATE TABLE IF NOT EXISTS public.pros_rge (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  siret TEXT NOT NULL,
  nom_entreprise TEXT,
  adresse TEXT,
  code_postal TEXT,
  commune TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  telephone TEXT,
  email TEXT,
  site_internet TEXT,
  code_qualification TEXT,
  nom_qualification TEXT,
  url_qualification TEXT,
  nom_certificat TEXT,
  domaine TEXT,
  meta_domaine TEXT,
  organisme TEXT,
  particulier BOOLEAN DEFAULT false,
  lien_date_debut DATE,
  lien_date_fin DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Ajout d'une colonne calculée pour la recherche géographique (Point)
-- Cela permet de faire des requêtes de proximité ultra-rapides
ALTER TABLE public.pros_rge 
ADD COLUMN IF NOT EXISTS location geography(POINT, 4326) 
GENERATED ALWAYS AS (
  ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography
) STORED;

-- 4. Indexation pour la performance
CREATE INDEX IF NOT EXISTS idx_pros_rge_siret ON public.pros_rge(siret);
CREATE INDEX IF NOT EXISTS idx_pros_rge_cp ON public.pros_rge(code_postal);
CREATE INDEX IF NOT EXISTS idx_pros_rge_location ON public.pros_rge USING GIST(location);

-- 5. Sécurité RLS (Row Level Security)
ALTER TABLE public.pros_rge ENABLE ROW LEVEL SECURITY;

-- Politique de lecture pour tout le monde (Public)
CREATE POLICY "Allow public read access" ON public.pros_rge
  FOR SELECT USING (true);