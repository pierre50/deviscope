-- Migration: Ajout d'une fonction pour pusher un message dans le JSONB
CREATE OR REPLACE FUNCTION append_chat_message(p_project_id UUID, p_new_msg JSONB)
RETURNS VOID AS $$
BEGIN
  UPDATE projects
  SET chat_state = jsonb_set(
    COALESCE(chat_state, '{"messages": []}'::jsonb), -- Si chat_state est null, on l'initialise
    '{messages}', 
    (COALESCE(chat_state->'messages', '[]'::jsonb)) || p_new_msg -- On concatène le nouveau message
  )
  WHERE id = p_project_id;
END;
$$ LANGUAGE plpgsql;