/**
 * @module infra/d1-worker/d1-rate-limit-store
 * @description RateLimitStore Port の D1 Worker Binding 実装。
 *
 * テーブル `rate_limit_counters` は d1/migrations/0011_rate_limit_counters.sql で作成する。
 * マイグレーション未適用の環境でも公開 POST を壊さないよう、テーブル不在時は
 * 制限なし (fail-open) として扱う。
 *
 * @副作用 D1 への UPSERT / DELETE のみ
 */

/**
 * @typedef {import('../../domain/port/gateways/rate-limit-store.js').RateLimitConsumeInput} RateLimitConsumeInput
 * @typedef {import('../../domain/port/gateways/rate-limit-store.js').RateLimitConsumeResult} RateLimitConsumeResult
 * @typedef {import('../../domain/port/gateways/rate-limit-store.js').RateLimitStore} RateLimitStore
 */

/**
 * テーブル未作成エラーかどうか。
 *
 * @param {unknown} err
 * @returns {boolean}
 */
function isMissingTableError(err) {
  const message = err instanceof Error ? err.message : String(err);
  return /no such table/i.test(message);
}

/**
 * @implements {RateLimitStore}
 */
export class D1RateLimitStore {
  /** @param {import('./d1-worker-client.js').D1WorkerClient} client */
  constructor(client) {
    this.client = client;
  }

  /**
   * カウンタを 1 増やして現在値を返す。
   *
   * @param {RateLimitConsumeInput} input
   * @returns {Promise<RateLimitConsumeResult>}
   */
  async consume({ key, windowSeconds, nowSeconds }) {
    const windowStart = Math.floor(nowSeconds / windowSeconds) * windowSeconds;
    const expiresAt = windowStart + windowSeconds * 2;

    let row;
    try {
      row = await this.client.queryFirst(
        `INSERT INTO rate_limit_counters (bucket_key, window_start, count, expires_at)
         VALUES (?, ?, 1, ?)
         ON CONFLICT(bucket_key) DO UPDATE SET
           count = CASE
             WHEN rate_limit_counters.window_start = excluded.window_start
             THEN rate_limit_counters.count + 1
             ELSE 1
           END,
           window_start = excluded.window_start,
           expires_at = excluded.expires_at
         RETURNING count, window_start`,
        key,
        windowStart,
        expiresAt,
      );
    } catch (err) {
      if (isMissingTableError(err)) {
        // マイグレーション未適用: 公開 POST を止めないよう制限なしにする
        return { count: 1, windowStart };
      }
      throw err;
    }

    const count = Number(row?.count) || 1;
    // 新しいウィンドウが始まったときだけ古い行を掃除してテーブルを肥大化させない
    if (count === 1) {
      try {
        await this.client.run(
          `DELETE FROM rate_limit_counters WHERE expires_at < ?`,
          nowSeconds,
        );
      } catch (_) { /* 掃除失敗は本体に影響させない */ }
    }

    return { count, windowStart: Number(row?.window_start) || windowStart };
  }
}
