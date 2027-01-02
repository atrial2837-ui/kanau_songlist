/**
 * @module adapter/http/read-json-body
 * @description Web Standard Request の body を JSON にパースするヘルパー。
 *
 * 公開 POST API が巨大な body でメモリを圧迫しないよう、サイズ上限を設ける。
 * 上限超過は HTTP 413 相当のエラーを throw する (mapErrorToResponse が status を読む)。
 *
 * @副作用 なし (Request の body を消費するのみ)
 */

/** 既定の上限 (256 KiB)。管理画面の一括更新でも十分な余裕がある。 */
export const DEFAULT_MAX_BODY_BYTES = 256 * 1024;

/**
 * 413 相当のエラーを生成する。
 *
 * @param {number} maxBytes
 * @returns {Error & { status: number }}
 */
function payloadTooLarge(maxBytes) {
  const err = new Error(`リクエストボディが大きすぎます (上限 ${maxBytes} bytes)`);
  /** @type {any} */ (err).status = 413;
  return /** @type {Error & { status: number }} */ (err);
}

/**
 * body を上限付きでテキストに読み出す。
 *
 * @param {Request} request
 * @param {number} maxBytes
 * @returns {Promise<string>}
 */
async function readTextWithLimit(request, maxBytes) {
  if (!request.body) return '';

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let text = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        throw payloadTooLarge(maxBytes);
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return text;
  } finally {
    // 上限超過などで途中終了した場合はストリームを解放する
    try {
      await reader.cancel();
    } catch (_) { /* 既に閉じている場合は無視 */ }
    try {
      reader.releaseLock();
    } catch (_) { /* 既に解放済みなら無視 */ }
  }
}

/**
 * Request body を JSON にパースする。
 * 空 body や不正 JSON の場合は null を返す (例外を投げない)。
 * サイズ上限を超えた場合のみ status=413 の Error を throw する。
 *
 * @param {Request} request - Web Standard Request
 * @param {{ maxBytes?: number }} [options]
 * @returns {Promise<unknown|null>}
 */
export async function readJsonBody(request, options = {}) {
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BODY_BYTES;

  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw payloadTooLarge(maxBytes);
  }

  let text;
  try {
    text = await readTextWithLimit(request, maxBytes);
  } catch (err) {
    if (/** @type {any} */ (err)?.status === 413) throw err;
    return null;
  }
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
