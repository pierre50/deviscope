-- Ajout de la colonne raw_analysis
ALTER TABLE "public"."project_analyses" 
ADD COLUMN "raw_analysis" jsonb DEFAULT '{}'::jsonb;

-- Commentaire pour la documentation
COMMENT ON COLUMN "public"."project_analyses"."raw_analysis" IS 'Stockage du JSON brut retourné par l''IA et les APIs externes (Sirene, etc.)';