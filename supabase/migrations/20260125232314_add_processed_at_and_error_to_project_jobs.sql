-- Create migration: add_processed_at_and_error_to_project_jobs

ALTER TABLE project_jobs 
ADD COLUMN processed_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN error TEXT;

-- Optional: Add index for faster queries on processed_at
CREATE INDEX idx_project_jobs_processed_at 
ON project_jobs(processed_at);

-- Optional: Add index for faster queries filtering completed jobs
CREATE INDEX idx_project_jobs_status_processed 
ON project_jobs(status, processed_at);