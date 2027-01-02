import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { D1RateLimitStore } from '../../../src/infra/d1-worker/d1-rate-limit-store.js';

function fakeClient({ row, error } = {}) {
  const calls = { queryFirst: [], run: [] };
  return {
    calls,
    async queryFirst(sql, ...bindings) {
      calls.queryFirst.push({ sql, bindings });
      if (error) throw error;
      return row;
    },
    async run(sql, ...bindings) {
      calls.run.push({ sql, bindings });
      return {};
    },
  };
}

describe('D1RateLimitStore', () => {
  it('UPSERT の結果から count と windowStart を返す', async () => {
    const client = fakeClient({ row: { count: 3, window_start: 600 } });
    const store = new D1RateLimitStore(client);
    const result = await store.consume({ key: 'bucket:abc', windowSeconds: 600, nowSeconds: 650 });
    assert.deepEqual(result, { count: 3, windowStart: 600 });
    assert.match(client.calls.queryFirst[0].sql, /INSERT INTO rate_limit_counters/);
    assert.deepEqual(client.calls.queryFirst[0].bindings, ['bucket:abc', 600, 1800]);
    assert.equal(client.calls.run.length, 0);
  });

  it('新しいウィンドウ (count=1) のとき古い行を掃除する', async () => {
    const client = fakeClient({ row: { count: 1, window_start: 1200 } });
    const store = new D1RateLimitStore(client);
    await store.consume({ key: 'bucket:abc', windowSeconds: 600, nowSeconds: 1250 });
    assert.equal(client.calls.run.length, 1);
    assert.match(client.calls.run[0].sql, /DELETE FROM rate_limit_counters/);
    assert.deepEqual(client.calls.run[0].bindings, [1250]);
  });

  it('テーブル未適用 (no such table) は fail-open で制限なし', async () => {
    const client = fakeClient({ error: new Error('no such table: rate_limit_counters') });
    const store = new D1RateLimitStore(client);
    const result = await store.consume({ key: 'bucket:abc', windowSeconds: 600, nowSeconds: 650 });
    assert.equal(result.count, 1);
    assert.equal(result.windowStart, 600);
  });

  it('テーブル未適用以外のエラーはそのまま throw する', async () => {
    const client = fakeClient({ error: new Error('D1_ERROR: database is locked') });
    const store = new D1RateLimitStore(client);
    await assert.rejects(
      () => store.consume({ key: 'bucket:abc', windowSeconds: 600, nowSeconds: 650 }),
      /database is locked/,
    );
  });
});
