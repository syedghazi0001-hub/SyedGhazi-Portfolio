-- Cloudflare D1 SQL Schema (syed-ghazi-db)
CREATE TABLE IF NOT EXISTS profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL, role TEXT NOT NULL, qualification TEXT DEFAULT '',
  status TEXT DEFAULT 'AVAILABLE WORLDWIDE', bio TEXT DEFAULT '', photo_url TEXT DEFAULT '',
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS chapters (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, sub TEXT DEFAULT '',
  desc TEXT DEFAULT '', cta TEXT DEFAULT '', list_title TEXT DEFAULT '', list_json TEXT DEFAULT '[]'
);
CREATE TABLE IF NOT EXISTS contacts ( key TEXT PRIMARY KEY, value TEXT DEFAULT '' );
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, category TEXT DEFAULT 'Website',
  location TEXT DEFAULT '', description TEXT DEFAULT '', url TEXT DEFAULT '', image_url TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, client_name TEXT NOT NULL, client_contact TEXT NOT NULL,
  project_type TEXT NOT NULL, budget TEXT DEFAULT '', timeline TEXT DEFAULT '',
  ref_link TEXT DEFAULT '', details TEXT NOT NULL, file_name TEXT DEFAULT '', file_r2_key TEXT DEFAULT '',
  status TEXT DEFAULT 'New', created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
