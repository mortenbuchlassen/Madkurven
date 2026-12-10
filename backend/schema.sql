CREATE TABLE IF NOT EXISTS households (
  secret_hash TEXT PRIMARY KEY,
  revision INTEGER NOT NULL,
  contents TEXT NOT NULL
);
