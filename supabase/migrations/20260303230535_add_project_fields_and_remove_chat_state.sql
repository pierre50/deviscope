-- 1. Ajout des nouvelles colonnes avec leurs valeurs par défaut
ALTER TABLE "public"."projects" 
ADD COLUMN "active_group_id" uuid DEFAULT gen_random_uuid(),
ADD COLUMN "current_step" text DEFAULT 'START' NOT NULL;

-- 2. Suppression de l'ancienne colonne chat_state
ALTER TABLE "public"."projects" 
DROP COLUMN "chat_state";