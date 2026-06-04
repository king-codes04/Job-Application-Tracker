-- 004_add_job_listing_id_to_applications.sql
ALTER TABLE applications
ADD COLUMN IF NOT EXISTS job_listing_id INTEGER REFERENCES job_listings(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_applications_job_listing_id ON applications(job_listing_id);
