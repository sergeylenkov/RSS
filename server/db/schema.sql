-- Schema applied automatically by the server on startup (see `db.ts`).
--
-- The same file can be used to initialise a database manually:
--
--   sqlite3 db/database.sqlite ".read db/schema.sql"
--
-- `IF NOT EXISTS` makes both paths safe to repeat and leaves existing data
-- untouched.

CREATE TABLE IF NOT EXISTS feeds (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rss TEXT UNIQUE,
  link TEXT,
  title TEXT,
  description TEXT,
  image TEXT,
  active INTEGER,
  status INTEGER,
  last_update TEXT,
  deleted INTEGER
);

CREATE TABLE IF NOT EXISTS entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  feed_id INTEGER,
  guid TEXT,
  link TEXT,
  title TEXT,
  description TEXT,
  read INTEGER,
  viewed INTEGER,
  favorite INTEGER,
  date TEXT
);
