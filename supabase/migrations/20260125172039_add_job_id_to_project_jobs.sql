alter table public.project_jobs
add column job_id text;

create index if not exists idx_project_jobs_job_id
on public.project_jobs(job_id);
