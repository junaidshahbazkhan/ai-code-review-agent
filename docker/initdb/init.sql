CREATE TABLE IF NOT EXISTS pasted_files (
  id SERIAL PRIMARY KEY,
  file_name TEXT NOT NULL,
  file_path TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pull_requests (
  id SERIAL PRIMARY KEY,
  repo_name TEXT NOT NULL,
  pr_number INT NOT NULL,
  pr_url TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS code_reviews (
  id SERIAL PRIMARY KEY,
  source_type TEXT NOT NULL,
  source_id INT NOT NULL,
  review TEXT NOT NULL,
  summary TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
