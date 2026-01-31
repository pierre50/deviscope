-- Add session_id column to projects table
alter table public.projects
add column session_id uuid not null default gen_random_uuid();

-- Add session_id column to project_files table
alter table public.project_files
add column session_id uuid not null default gen_random_uuid();

-- Create indexes for session_id
create index if not exists idx_projects_session_id 
on public.projects using btree (session_id) tablespace pg_default;

create index if not exists idx_project_files_session_id 
on public.project_files using btree (session_id) tablespace pg_default;

-- Create composite indexes for common queries
create index if not exists idx_projects_session_id_user_id 
on public.projects using btree (session_id, user_id) tablespace pg_default;

create index if not exists idx_project_files_session_id_user_id 
on public.project_files using btree (session_id, user_id) tablespace pg_default;

-- Add constraint to ensure either user_id or session_id is present
-- (This will be enforced at application level for more flexibility)

-- Comment columns for clarity
comment on column public.projects.session_id is 'Session ID for anonymous/unauthenticated users. Becomes null when user_id is set.';
comment on column public.project_files.session_id is 'Session ID for anonymous/unauthenticated users. Becomes null when user_id is set.';