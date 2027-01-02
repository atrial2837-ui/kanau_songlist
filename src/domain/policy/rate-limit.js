/**
 * @module domain/policy/rate-limit
 * @description 公開 POST API の回数制限ポリシー (純粋関数)。
 *
 * 固定ウィンドウ方式。カウントの保存は RateLimitStore Port が担当し、
 * ここでは「保存済みカウントが上限以内か」「あと何秒待てば再開できるか」だけを判定する。
 *
 * @副作用 なし
 */

/**
 * 公開 POST ごとの制限設定。
 * 独自ドメインが無く Cloudflare Rate Limiting Rules が使えないため、
 * アプリ側で IP ハッシュ単位の固定ウィンドウ制限をかける。
 */
export const PUBLIC_POST_LIMITS = Object.freeze({
  songRequestCreate: Object.freeze({ bucket: 'song-request-create', limit: 5,  windowSeconds: 600 }),
  songRequestVote:   Object.freeze({ bucket: 'song-request-vote',   limit: 60, windowSeconds: 600 }),
  timestampSubmit:   Object.freeze({ bucket: 'timestamp-submit',    limit: 30, windowSeconds: 600 }),
});

/**
 * @typedef {object} RateLimitDecision
 * @property {boolean} allowed
 * @property {number} remaining
 * @property {number} retryAfterSeconds - 不許可時の待機秒数 (許可時は 0)
 */

/**
 * 固定ウィンドウのカウントから許可可否を判定する。
 *
 * @param {object} input
 * @param {number} input.count - 今回のリクエストを含むウィンドウ内カウント
 * @param {number} input.limit - ウィンドウ内の上限
 * @param {number} input.windowStart - ウィンドウ開始時刻 (UNIX 秒)
 * @param {number} input.nowSeconds - 現在時刻 (UNIX 秒)
 * @param {number} input.windowSeconds - ウィンドウ長 (秒)
 * @returns {RateLimitDecision}
 */
export function evaluateRateLimit({ count, limit, windowStart, nowSeconds, windowSeconds }) {
  if (count <= limit) {
    return {
      allowed: true,
      remaining: Math.max(0, limit - count),
      retryAfterSeconds: 0,
    };
  }
  const resetAt = windowStart + windowSeconds;
  return {
    allowed: false,
    remaining: 0,
    retryAfterSeconds: Math.max(1, resetAt - nowSeconds),
  };
}
