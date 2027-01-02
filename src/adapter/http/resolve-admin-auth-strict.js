/**
 * @module adapter/http/resolve-admin-auth-strict
 * @description ADMIN_AUTH_STRICT 環境変数から認証 strict モードを解決する。
 *
 * - 未設定 / その他の値 → true  (未設定なら拒否。安全側デフォルト)
 * - 'false' / '0'      → false (明示的に指定した場合のみ旧互換の素通り)
 * - 'true' / '1'       → true
 *
 * @副作用 なし
 */

/**
 * @param {string|boolean|undefined|null} value
 * @returns {boolean}
 */
export function resolveAdminAuthStrict(value) {
  if (value === false || value === 'false' || value === '0') return false;
  return true;
}
