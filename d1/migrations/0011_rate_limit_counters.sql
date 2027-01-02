-- 公開 POST API (曲リクエスト投稿・投票・タイムスタンプ提案) の回数制限カウンタ。
--
-- 独自ドメインが無く Cloudflare Rate Limiting Rules が使えないため、
-- アプリ側で IP ハッシュ単位の固定ウィンドウ制限を行う。
-- キーには IP の生値ではなくソルト付き SHA-256 ハッシュを保存する。
-- 行は新しいウィンドウ開始時に expires_at を見て間引く。

CREATE TABLE IF NOT EXISTS rate_limit_counters (
  bucket_key   TEXT    PRIMARY KEY,
  window_start INTEGER NOT NULL,
  count        INTEGER NOT NULL,
  expires_at   INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rate_limit_counters_expires
  ON rate_limit_counters(expires_at);
