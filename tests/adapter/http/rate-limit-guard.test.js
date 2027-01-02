import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { enforcePublicRateLimit, hashClientIp } from '../../../src/adapter/http/rate-limit-guard.js';
import { InMemoryRateLimitStore, FakeClock } from '../../../src/infra/in-memory/index.js';

function makeCtx(ip = '203.0.113.10') {
  return {
    request: new Request('https://example.test/api/song-requests', {
      method: 'POST',
      headers: { 'cf-connecting-ip': ip },
    }),
    env: { RATE_LIMIT_SALT: 'test-salt' },
    query: new URLSearchParams(),
  };
}

describe('hashClientIp', () => {
  it('同じ IP とソルトは同じハッシュになる', async () => {
    const a = await hashClientIp('203.0.113.10', 'salt');
    const b = await hashClientIp('203.0.113.10', 'salt');
    assert.equal(a, b);
    assert.match(a, /^[0-9a-f]{64}$/);
  });

  it('ソルトが違えばハッシュも変わる', async () => {
    const a = await hashClientIp('203.0.113.10', 'salt-a');
    const b = await hashClientIp('203.0.113.10', 'salt-b');
    assert.notEqual(a, b);
  });
});

describe('enforcePublicRateLimit', () => {
  const config = { bucket: 'test-bucket', limit: 2, windowSeconds: 600 };

  it('上限以内は null を返す', async () => {
    const store = new InMemoryRateLimitStore();
    const clock = new FakeClock(new Date('2026-01-01T00:10:00Z'));
    const deps = { rateLimits: store, clock };
    assert.equal(await enforcePublicRateLimit(makeCtx(), deps, config), null);
    assert.equal(await enforcePublicRateLimit(makeCtx(), deps, config), null);
  });

  it('上限超過で 429 と Retry-After を返す', async () => {
    const store = new InMemoryRateLimitStore();
    const clock = new FakeClock(new Date('2026-01-01T00:10:00Z'));
    const deps = { rateLimits: store, clock };
    const ctx = makeCtx();
    await enforcePublicRateLimit(ctx, deps, config);
    await enforcePublicRateLimit(ctx, deps, config);
    const res = await enforcePublicRateLimit(ctx, deps, config);
    assert.ok(res);
    assert.equal(res.status, 429);
    const body = await res.json();
    assert.ok(body.error);
    assert.ok(Number(res.headers.get('retry-after')) > 0);
  });

  it('保存キーに IP の生値を含めない', async () => {
    const store = new InMemoryRateLimitStore();
    const clock = new FakeClock(new Date('2026-01-01T00:10:00Z'));
    const deps = { rateLimits: store, clock };
    await enforcePublicRateLimit(makeCtx('198.51.100.7'), deps, config);
    const keys = [...store._map.keys()];
    assert.equal(keys.length, 1);
    assert.ok(!keys[0].includes('198.51.100.7'));
    assert.ok(keys[0].startsWith('test-bucket:'));
  });

  it('別 IP は別カウントになる', async () => {
    const store = new InMemoryRateLimitStore();
    const clock = new FakeClock(new Date('2026-01-01T00:10:00Z'));
    const deps = { rateLimits: store, clock };
    await enforcePublicRateLimit(makeCtx('198.51.100.1'), deps, config);
    await enforcePublicRateLimit(makeCtx('198.51.100.1'), deps, config);
    assert.equal(await enforcePublicRateLimit(makeCtx('198.51.100.2'), deps, config), null);
  });

  it('rateLimits が無い場合は制限しない', async () => {
    assert.equal(await enforcePublicRateLimit(makeCtx(), {}, config), null);
  });
});
