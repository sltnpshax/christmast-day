CREATE TABLE IF NOT EXISTS wishes (
  id TEXT PRIMARY KEY,
  author_name VARCHAR(40) NOT NULL,
  relation VARCHAR(40) DEFAULT 'Keluarga',
  message VARCHAR(280) NOT NULL,
  color VARCHAR(7) NOT NULL DEFAULT '#f59e0b'
    CHECK (color ~ '^#[0-9a-fA-F]{6}$'),
  ornament_type VARCHAR(24) NOT NULL DEFAULT 'bauble',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wishes_created_at
  ON wishes (created_at DESC);

CREATE TABLE IF NOT EXISTS site_settings (
  key VARCHAR(64) PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);