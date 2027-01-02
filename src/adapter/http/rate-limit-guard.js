/**
 * @module adapter/http/rate-limit-guard
 * @description 公開 POST API の回数制限ガード。
 *
 * クライアント IP はソルト付き SHA-256 でハッシュ化し、生値は保存しない。
 * 制限超過時は 429 + Retry-After の Response を返す。
 *
 * @副作用 RateLimitStore への書き込みのみ
 */

import { evaluateRateLimit } from '../../domain/policy/rate-limit.js';
import { jsonResponse } from './json-presenter.js';

/**
 * リクエストからクライアント IP を取得する (Cloudflare / プロキシ配下)。
 *
 * @param {Request} request
 * @returns {string}
 */
function clientIpOf(request) {
  const cf = request.headers.get('cf-connecting-ip');
  if (cf) return cf.trim();
  const xff = request.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return 'unknown';
}

/**
 * IP をソルト付き SHA-256 でハッシュ化する。
 *
 * @param {string} ip
 * @param {string} salt
 * @returns {Promise<string>}
 */
export async function hashClientIp(ip, salt) {
  const bytes = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * 制限内なら null、超過なら 429 Response を返す。
 *
 * @param {import('./router.js').RouteContext} ctx
 * @param {object} deps
 * @param {{ bucket: string, limit: number, windowSeconds: number }} config
 * @returns {Promise<Response|null>}
 */
export async function enforcePublicRateLimit(ctx, deps, config) {
  const store = deps?.rateLimits;
  // ストア未注入 (テストやローカル) の場合は制限しない
  if (!store) return null;

  const now = deps.clock?.now?.() ?? new Date();
  const nowSeconds = Math.floor(now.getTime() / 1000);
  // RATE_LIMIT_SALT 推奨。未設定時は ADMIN_TOKEN を流用し、それも無ければ固定値。
  const salt = ctx.env?.RATE_LIMIT_SALT || ctx.env?.ADMIN_TOKEN || 'kanau-rate-limit';
  const clientHash = await hashClientIp(clientIpOf(ctx.request), salt);
  const key = `${config.bucket}:${clientHash}`;

  const { count, windowStart } = await store.consume({
    key,
    windowSeconds: config.windowSeconds,
    nowSeconds,
  });

  const decision = evaluateRateLimit({
    count,
    limit: config.limit,
    windowStart,
    nowSeconds,
    windowSeconds: config.windowSeconds,
  });

  if (decision.allowed) return null;

  return jsonResponse(
    { error: 'リクエストが多すぎます。しばらく待ってから再試行してください' },
    429,
    { 'Retry-After': String(decision.retryAfterSeconds) },
  );
}
