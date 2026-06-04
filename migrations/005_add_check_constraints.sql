DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'users_role_check'
  ) THEN
    ALTER TABLE users
    ADD CONSTRAINT users_role_check CHECK (role IN ('candidate', 'employer'));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'applications_status_check'
  ) THEN
    ALTER TABLE applications
    ADD CONSTRAINT applications_status_check CHECK (status IN ('applied', 'interviewing', 'offer', 'rejected', 'archived'));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'job_listings_status_check'
  ) THEN
    ALTER TABLE job_listings
    ADD CONSTRAINT job_listings_status_check CHECK (status IN ('open', 'paused', 'closed'));
  END IF;
END $$;
