-- 003_create_job_listings.sql
CREATE TABLE IF NOT EXISTS job_listings (
  id SERIAL PRIMARY KEY,
  employer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  location VARCHAR(255),
  status VARCHAR(50) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'paused', 'closed')),
  posted_date DATE NOT NULL DEFAULT CURRENT_DATE,
  application_deadline DATE,
  link TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_job_listings_employer_id ON job_listings(employer_id);
CREATE INDEX IF NOT EXISTS idx_job_listings_status ON job_listings(status);
