import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { evaluateRateLimit, PUBLIC_POST_LIMITS } from '../../../src/domain/policy/rate-limit.js';

describe('evaluateRateLimit', () => {
  it('上限以内は許可され remaining が減る', () => {
    const d = evaluateRateLimit({
      count: 2, limit: 5, windowStart: 600, nowSeconds: 630, windowSeconds: 600,
    });
    assert.equal(d.allowed, true);
    assert.equal(d.remaining, 3);
    assert.equal(d.retryAfterSeconds, 0);
  });

  it('上限ちょうどは許可される', () => {
    const d = evaluateRateLimit({
      count: 5, limit: 5, windowStart: 600, nowSeconds: 630, windowSeconds: 600,
    });
    assert.equal(d.allowed, true);
    assert.equal(d.remaining, 0);
  });

  it('上限超過は不許可で、ウィンドウ終了までの待機秒数を返す', () => {
    const d = evaluateRateLimit({
      count: 6, limit: 5, windowStart: 600, nowSeconds: 630, windowSeconds: 600,
    });
    assert.equal(d.allowed, false);
    assert.equal(d.remaining, 0);
    assert.equal(d.retryAfterSeconds, 570);
  });

  it('待機秒数は最低 1 秒', () => {
    const d = evaluateRateLimit({
      count: 2, limit: 1, windowStart: 600, nowSeconds: 1200, windowSeconds: 600,
    });
    assert.equal(d.allowed, false);
    assert.equal(d.retryAfterSeconds, 1);
  });

  it('公開 POST の制限設定が定義されている', () => {
    for (const key of ['songRequestCreate', 'songRequestVote', 'timestampSubmit']) {
      const cfg = PUBLIC_POST_LIMITS[key];
      assert.ok(cfg.bucket);
      assert.ok(cfg.limit > 0);
      assert.ok(cfg.windowSeconds > 0);
    }
  });
});
