import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { onRequest } from '../../functions/api/admin/[[path]].js';

describe('Pages admin function', () => {
  it('ADMIN_TOKEN 未設定（strict デフォルト）では 401 で拒否する', async () => {
    const response = await onRequest({
      request: new Request('https://example.test/api/admin/health'),
      env: {},
      params: { path: ['health'] },
    });

    assert.equal(response.status, 401);
    assert.equal((await response.json()).error, 'ADMIN_TOKEN is not configured');
  });

  it('トークン不一致は 401 で拒否する', async () => {
    const response = await onRequest({
      request: new Request('https://example.test/api/admin/health', {
        headers: { 'x-admin-token': 'wrong' },
      }),
      env: { ADMIN_TOKEN: 'secret' },
      params: { path: ['health'] },
    });

    assert.equal(response.status, 401);
  });

  it('D1不要の /health は DB binding なしでも応答する', async () => {
    const response = await onRequest({
      request: new Request('https://example.test/api/admin/health', {
        headers: { 'x-admin-token': 'secret' },
      }),
      env: { ADMIN_TOKEN: 'secret' },
      params: { path: ['health'] },
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, db: false });
  });

  it('D1が必要なルートでは依存構築エラーを返す', async () => {
    const response = await onRequest({
      request: new Request('https://example.test/api/admin/status', {
        headers: { 'x-admin-token': 'secret' },
      }),
      env: { ADMIN_TOKEN: 'secret' },
      params: { path: ['status'] },
    });

    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: 'D1 binding DB is missing' });
  });
});
