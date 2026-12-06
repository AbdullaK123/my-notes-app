-- Up Migration
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuidv7(),
    username TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE workspaces 
ADD COLUMN user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE items 
ADD COLUMN user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE chunks
ADD COLUMN user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE;


CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_workspaces_user_id ON workspaces (user_id);
CREATE INDEX IF NOT EXISTS idx_items_user_id ON items (user_id);
CREATE INDEX IF NOT EXISTS idx_chunks_user_id ON chunks (user_id);

-- Down Migration
DROP INDEX IF EXISTS idx_chunks_user_id;
DROP INDEX IF EXISTS idx_items_user_id;
DROP INDEX IF EXISTS idx_workspaces_user_id;
DROP INDEX IF EXISTS idx_sessions_user_id;

ALTER TABLE chunks DROP COLUMN IF EXISTS user_id;
ALTER TABLE items DROP COLUMN IF EXISTS user_id;
ALTER TABLE workspaces DROP COLUMN IF EXISTS user_id;

DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS users;