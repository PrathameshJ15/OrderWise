exports.up = (pgm) => {
  pgm.sql(`
    -- ADD GOOGLE OAUTH COLUMNS TO USERS TABLE
    ALTER TABLE users
      ADD COLUMN IF NOT EXISTS google_id VARCHAR(255),
      ADD COLUMN IF NOT EXISTS avatar_url TEXT,
      ADD COLUMN IF NOT EXISTS auth_provider VARCHAR(50) NOT NULL DEFAULT 'local';

    -- CREATE UNIQUE PARTIAL INDEX ON google_id
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_id
      ON users(google_id)
      WHERE google_id IS NOT NULL;

    -- ALLOW NULL PASSWORD_HASH FOR OAUTH-ONLY REGISTRATIONS
    ALTER TABLE users
      ALTER COLUMN password_hash DROP NOT NULL;
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    DROP INDEX IF EXISTS idx_users_google_id;

    ALTER TABLE users
      DROP COLUMN IF EXISTS google_id,
      DROP COLUMN IF EXISTS avatar_url,
      DROP COLUMN IF EXISTS auth_provider;
  `);
};
