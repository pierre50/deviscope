-- Suppression de la fonction de mise à jour du chat_state
DROP FUNCTION IF EXISTS "public"."append_chat_message"(p_project_id UUID, p_new_msg JSONB);