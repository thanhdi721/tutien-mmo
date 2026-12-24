CREATE TABLE IF NOT EXISTS players (
 id TEXT PRIMARY KEY, login TEXT NOT NULL UNIQUE, name TEXT NOT NULL, salt TEXT NOT NULL, verifier TEXT NOT NULL,
 hero TEXT NOT NULL, rev INTEGER NOT NULL DEFAULT 1, base_power INTEGER NOT NULL, created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, player TEXT NOT NULL REFERENCES players(id), expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS limits (bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS rooms (
 code TEXT PRIMARY KEY, kind TEXT NOT NULL, a TEXT NOT NULL, b TEXT, roster TEXT NOT NULL,
 seed INTEGER NOT NULL, starts INTEGER NOT NULL, expires INTEGER NOT NULL, log TEXT NOT NULL DEFAULT '[]',
 result TEXT, floor INTEGER, version INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS rooms_a ON rooms(a,result,expires);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS rooms_b ON rooms(b,result,expires);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS rooms_w ON rooms(result,kind);
