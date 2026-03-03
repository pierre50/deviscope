CREATE TABLE project_messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    group_id text NOT NULL,
    role text NOT NULL,
    type text NOT NULL DEFAULT 'text',
    content text NOT NULL,
    metadata jsonb,
    step_id text,
    is_streaming boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_project_messages_project_id ON project_messages(project_id);
CREATE INDEX idx_project_messages_group_id ON project_messages(group_id);