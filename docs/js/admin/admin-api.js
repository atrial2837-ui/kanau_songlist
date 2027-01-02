/**
 * 管理 API クライアント。
 * x-admin-token は管理画面の入力欄 (localStorage と同期済み) から読む。
 */
import { $ } from '../utils.js';

export async function adminApi(path, body) {
  const res = await fetch(`/api/admin/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      'content-type': 'application/json',
      'x-admin-token': $('#admin-token')?.value || '',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}
