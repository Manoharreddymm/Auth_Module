# Table is managed directly in the database.
# Schema reference:
#
# CREATE TABLE users (
#     id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
#     email       VARCHAR(255) UNIQUE NOT NULL,
#     username    VARCHAR(100) UNIQUE NOT NULL,
#     password_hash TEXT NOT NULL,
#     role        VARCHAR(20) NOT NULL DEFAULT 'user',
#     is_active   BOOLEAN NOT NULL DEFAULT TRUE,
#     is_verified BOOLEAN NOT NULL DEFAULT FALSE,
#     created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
#     updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
# );
