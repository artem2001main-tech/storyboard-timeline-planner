CREATE TABLE IF NOT EXISTS projects (
  id         SERIAL PRIMARY KEY,
  title      TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scenes (
  id         SERIAL PRIMARY KEY,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title      TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  stage      TEXT NOT NULL CHECK (stage IN ('intro', 'main', 'outro')),
  timecode   TEXT NOT NULL CHECK (char_length(trim(timecode)) > 0),
  shot_type  TEXT NOT NULL CHECK (char_length(trim(shot_type)) > 0),
  notes      TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_scenes_stage ON scenes(stage);
CREATE INDEX IF NOT EXISTS idx_scenes_created_at ON scenes(created_at DESC);