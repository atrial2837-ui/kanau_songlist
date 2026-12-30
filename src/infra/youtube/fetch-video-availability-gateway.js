/**
 * @module infra/youtube/fetch-video-availability-gateway
 * @description YouTube の公開状態を API キーなしで調べる実装。
 *
 * oEmbed は「埋め込み禁止」でもエラーを返すため、それだけでは非公開と言い切れない。
 * 非公開や削除ではサムネイルも 404 になるので、両方が揃ったときだけ unavailable とする。
 * 通信エラーや混雑(429/5xx)は unknown にして、呼び出し側に前回の状態を保たせる。
 */

const VIDEO_ID_RE = /(?:youtu\.be\/|youtube\.com\/(?:live\/|shorts\/|embed\/|watch\?(?:[^#]*&)?v=))([\w-]{11})/;
const BLOCKED = new Set([401, 403, 404]);

/**
 * @implements {import('../../domain/port/gateways/video-availability-gateway.js').VideoAvailabilityGateway}
 */
export class FetchVideoAvailabilityGateway {
  /**
   * @param {typeof fetch} [fetchImpl] DI 用 (テスト時は mock)
   * @param {{ concurrency?: number, timeoutMs?: number }} [options]
   */
  constructor(fetchImpl, { concurrency = 8, timeoutMs = 10000 } = {}) {
    this.fetch = fetchImpl ? (...args) => fetchImpl(...args) : (...args) => fetch(...args);
    this.concurrency = concurrency;
    this.timeoutMs = timeoutMs;
  }

  /** @returns {Promise<number>} HTTP ステータス。通信できなければ 0 */
  async status(url) {
    try {
      const res = await this.fetch(url, { signal: AbortSignal.timeout(this.timeoutMs) });
      return res.status;
    } catch {
      return 0;
    }
  }

  /** @returns {Promise<import('../../domain/port/gateways/video-availability-gateway.js').VideoAvailability>} */
  async checkOne(url) {
    const id = String(url || '').match(VIDEO_ID_RE)?.[1];
    if (!id) return 'unknown';

    const watch = encodeURIComponent(`https://www.youtube.com/watch?v=${id}`);
    const embed = await this.status(`https://www.youtube.com/oembed?format=json&url=${watch}`);
    if (embed === 200) return 'available';
    if (!BLOCKED.has(embed)) return 'unknown';

    const thumb = await this.status(`https://i.ytimg.com/vi/${id}/mqdefault.jpg`);
    if (thumb === 404) return 'unavailable';
    return thumb === 200 ? 'available' : 'unknown';
  }

  /** @param {string[]} urls */
  async check(urls) {
    const queue = [...new Set(urls)];
    const result = new Map();
    const worker = async () => {
      while (queue.length) {
        const url = queue.shift();
        result.set(url, await this.checkOne(url));
      }
    };
    await Promise.all(Array.from({ length: this.concurrency }, worker));
    return result;
  }
}
