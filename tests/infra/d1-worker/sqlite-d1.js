/**
 * @module tests/infra/d1-worker/sqlite-d1
 * @description node:sqlite を D1 Worker Binding 互換の薄いアダプタで包むテストヘルパー。
 *
 * D1WorkerClient / D1Repository が使う `db.prepare(...).bind(...).all()/first()/run()` と
 * `db.batch([...])` を再現する。Node 22.5 以上が必要（CI も Node 22）。
 */

import { DatabaseSync } from 'node:sqlite';

const SCHEMA = `
CREATE TABLE channels (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE artists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  normalized_name TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
);

CREATE TABLE songs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  normalized_title TEXT NOT NULL,
  artist_id INTEGER,
  song_key TEXT NOT NULL UNIQUE,
  display_key TEXT NOT NULL DEFAULT '',
  genre TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE streams (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel_id INTEGER NOT NULL,
  source_index INTEGER,
  streamed_on TEXT NOT NULL,
  title TEXT,
  url TEXT,
  url_key TEXT,
  song_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  UNIQUE(channel_id, streamed_on, url_key)
);

CREATE TABLE stream_songs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stream_id INTEGER NOT NULL,
  song_id INTEGER,
  position INTEGER NOT NULL,
  raw_text TEXT,
  title_snapshot TEXT,
  artist_snapshot TEXT,
  song_key_snapshot TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(stream_id, position)
);

CREATE TABLE song_channel_stats (
  song_id INTEGER NOT NULL,
  channel_id INTEGER NOT NULL,
  sing_count INTEGER NOT NULL DEFAULT 0,
  source_index INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(song_id, channel_id)
);

CREATE TABLE song_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  artist TEXT NOT NULL DEFAULT '',
  url TEXT,
  requester_name TEXT,
  status TEXT NOT NULL DEFAULT 'unregistered',
  vote_count INTEGER NOT NULL DEFAULT 1 CHECK (vote_count >= 0),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  owner_token_hash TEXT
);

CREATE TABLE community_timestamps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel_code TEXT NOT NULL,
  stream_index INTEGER NOT NULL,
  song_index INTEGER NOT NULL,
  time_seconds INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  submitter_note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  reviewed_at TEXT,
  reviewer_note TEXT
);
`;

/**
 * node:sqlite の prepare 結果を D1 の PreparedStatement 風にする。
 *
 * @param {DatabaseSync} sqlite
 * @param {string} sql
 * @param {any[]} bindings
 */
function makeStatement(sqlite, sql, bindings = []) {
  return {
    bind(...args) {
      return makeStatement(sqlite, sql, args);
    },
    async all() {
      return { results: sqlite.prepare(sql).all(...bindings) };
    },
    async first() {
      return sqlite.prepare(sql).get(...bindings) ?? null;
    },
    async run() {
      const info = sqlite.prepare(sql).run(...bindings);
      return {
        success: true,
        meta: {
          last_row_id: Number(info.lastInsertRowid),
          changes: Number(info.changes),
        },
      };
    },
    /** batch 用: 同期的に実行して結果を返す */
    _runRaw() {
      return sqlite.prepare(sql).run(...bindings);
    },
  };
}

/**
 * D1 互換のテスト用 DB を作成する。
 *
 * @param {{ seedChannels?: boolean }} [options]
 * @returns {{ db: object, sqlite: DatabaseSync, close: () => void }}
 */
export function createSqliteD1(options = {}) {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(SCHEMA);

  if (options.seedChannels) {
    const stmt = sqlite.prepare(
      `INSERT INTO channels (code, name, sort_order, created_at) VALUES (?, ?, ?, ?)`,
    );
    stmt.run('new', '新ch', 1, '2026-01-01T00:00:00.000Z');
    stmt.run('old', '旧ch', 2, '2026-01-01T00:00:00.000Z');
  }

  const db = {
    prepare(sql) {
      return makeStatement(sqlite, sql);
    },
    async batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const results = statements.map((stmt) => stmt._runRaw());
        sqlite.exec('COMMIT');
        return results;
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    },
  };

  return { db, sqlite, close: () => sqlite.close() };
}
