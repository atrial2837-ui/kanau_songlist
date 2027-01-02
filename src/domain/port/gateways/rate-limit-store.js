/**
 * @module domain/port/gateways/rate-limit-store
 * @description RateLimitStore Port (interface)。
 *
 * 公開 POST API の固定ウィンドウ回数制限カウンタを保存する。
 * キーには IP の生値ではなくソルト付きハッシュを渡すこと。
 *
 * @副作用 なし (typedef のみ)
 */

/**
 * @typedef {object} RateLimitConsumeInput
 * @property {string} key - バケット + クライアントハッシュ
 * @property {number} windowSeconds - ウィンドウ長 (秒)
 * @property {number} nowSeconds - 現在時刻 (UNIX 秒)
 */

/**
 * @typedef {object} RateLimitConsumeResult
 * @property {number} count - 今回のリクエストを含むウィンドウ内カウント
 * @property {number} windowStart - ウィンドウ開始時刻 (UNIX 秒)
 */

/**
 * @typedef {object} RateLimitStore
 * @property {(input: RateLimitConsumeInput) => Promise<RateLimitConsumeResult>} consume
 *   - キーのカウンタを 1 増やし、現在のカウントとウィンドウ開始時刻を返す。
 *     ウィンドウが変わっていれば 1 から数え直す。
 */

export {};
