-- 1. Index sur profiles.plan_type
CREATE INDEX IF NOT EXISTS idx_profiles_plan_type 
  ON public.profiles USING btree (plan_type) TABLESPACE pg_default;

-- 2. Index sur project_analyses.user_id
CREATE INDEX IF NOT EXISTS idx_project_analyses_user_id 
  ON public.project_analyses USING btree (user_id) TABLESPACE pg_default;

-- 3. Index sur project_jobs.created_at
CREATE INDEX IF NOT EXISTS idx_project_jobs_created_at 
  ON public.project_jobs USING btree (created_at) TABLESPACE pg_default;

-- 4. Index UNIQUE sur siret (nullable)
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_siret 
  ON public.profiles (siret) 
  WHERE siret IS NOT NULL;

-- 5. CHECK pour subscription_status
ALTER TABLE public.profiles 
  DROP CONSTRAINT IF EXISTS subscription_status_check;

ALTER TABLE public.profiles 
  ADD CONSTRAINT subscription_status_check CHECK (
    subscription_status IN ('active', 'inactive', 'past_due', 'canceled')
  );

-- 6. CHECK pour plan_type
ALTER TABLE public.profiles 
  DROP CONSTRAINT IF EXISTS plan_type_check;

ALTER TABLE public.profiles 
  ADD CONSTRAINT plan_type_check CHECK (
    plan_type IN ('free', 'pro', 'enterprise')
  );

-- 7. Index composé user + status
CREATE INDEX IF NOT EXISTS idx_projects_user_status 
  ON public.projects USING btree (user_id, status) TABLESPACE pg_default;

-- 8. Index sur project_files.type
CREATE INDEX IF NOT EXISTS idx_project_files_type 
  ON public.project_files USING btree (type) TABLESPACE pg_default;

-- 9. Index sur project_files.status
CREATE INDEX IF NOT EXISTS idx_project_files_status 
  ON public.project_files USING btree (status) TABLESPACE pg_default;