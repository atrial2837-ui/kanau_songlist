/**
 * @module infra/in-memory/in-memory-rate-limit-store
 * @description RateLimitStore Port のインメモリ実装 (テスト用)。
 *
 * @副作用 なし (インスタンス内 Map への書き込みのみ)
 */

/**
 * @typedef {import('../../domain/port/gateways/rate-limit-store.js').RateLimitConsumeInput} RateLimitConsumeInput
 * @typedef {import('../../domain/port/gateways/rate-limit-store.js').RateLimitConsumeResult} RateLimitConsumeResult
 * @typedef {import('../../domain/port/gateways/rate-limit-store.js').RateLimitStore} RateLimitStore
 */

/**
 * @implements {RateLimitStore}
 */
export class InMemoryRateLimitStore {
  constructor() {
    /** @type {Map<string, { windowStart: number, count: number }>} */
    this._map = new Map();
  }

  /**
   * @param {RateLimitConsumeInput} input
   * @returns {Promise<RateLimitConsumeResult>}
   */
  async consume({ key, windowSeconds, nowSeconds }) {
    const windowStart = Math.floor(nowSeconds / windowSeconds) * windowSeconds;
    const current = this._map.get(key);
    const next = current && current.windowStart === windowStart
      ? { windowStart, count: current.count + 1 }
      : { windowStart, count: 1 };
    this._map.set(key, next);
    return { count: next.count, windowStart };
  }
}
