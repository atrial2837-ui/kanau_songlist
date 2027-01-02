import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { buildSongRequestRouter } from '../../../src/adapter/http/song-request-router.js';
import { InMemoryRateLimitStore, FakeClock } from '../../../src/infra/in-memory/index.js';

function fakeSongRequests() {
  let nextId = 1;
  return {
    async insert({ title, artist, url, requesterName }) {
      return {
        id: nextId++,
        title,
        artist,
        url,
        requesterName,
        status: 'unregistered',
        voteCount: 1,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      };
    },
  };
}

describe('公開 POST の回数制限 (song-requests)', () => {
  it('同一 IP から 6 回目の投稿は 429 になる', async () => {
    const rateLimits = new InMemoryRateLimitStore();
    const clock = new FakeClock(new Date('2026-01-01T00:10:00Z'));
    const songRequests = fakeSongRequests();
    const router = buildSongRequestRouter({
      getDeps: () => ({ songRequests, rateLimits, clock }),
    });
    const env = { RATE_LIMIT_SALT: 'test-salt' };
    const makeReq = () => new Request('https://example.test/api/song-requests', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'cf-connecting-ip': '203.0.113.10',
      },
      body: JSON.stringify({ title: 'テスト曲', artist: '歌手' }),
    });

    for (let i = 0; i < 5; i++) {
      const res = await router.dispatch(makeReq(), env);
      assert.equal(res.status, 201);
    }
    const res = await router.dispatch(makeReq(), env);
    assert.equal(res.status, 429);
    assert.ok(Number(res.headers.get('retry-after')) > 0);
  });
});
