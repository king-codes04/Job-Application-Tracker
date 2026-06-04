-- 001_create_users.sql
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'candidate' CHECK (role IN ('candidate', 'employer')),
  company_name VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
