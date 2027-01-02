/**
 * @file tests/usecase/replace-setlist.test.js
 * @description セトリを書き換えたとき、時刻が曲と一緒に動くことを実際の SQL で確かめる。
 */
import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { addStream } from '../../src/usecase/add-stream.js';
import { replaceSetlist } from '../../src/usecase/replace-setlist.js';
import { createD1WorkerDeps } from '../../src/infra/wire/d1-worker-deps.js';
import { createSqliteD1 } from '../infra/d1-worker/sqlite-d1.js';

const cleanups = [];
afterEach(() => { while (cleanups.length) cleanups.pop()(); });

const INPUT = { channelCode: 'new', streamedOn: '2026-01-15', title: '枠', url: 'https://example.com/1', sourceIndex: 7 };

async function setup() {
  const { db, sqlite, close } = createSqliteD1({ seedChannels: true });
  cleanups.push(close);
  const deps = createD1WorkerDeps({ DB: db });
  const { streamId } = await addStream(deps, { ...INPUT, songsText: 'A / x\nB / x\nC / x' });
  await deps.timestamps.replaceApproved('new', 7, [
    { songIndex: 0, timeSeconds: 100 }, { songIndex: 1, timeSeconds: 200 }, { songIndex: 2, timeSeconds: 300 },
  ], '2026-01-15T00:00:00.000Z');
  // 同じ番号の別チャンネルと、別の枠は動いてはいけない
  await deps.timestamps.replaceApproved('old', 7, [{ songIndex: 1, timeSeconds: 11 }], '2026-01-15T00:00:00.000Z');
  await deps.timestamps.replaceApproved('new', 8, [{ songIndex: 1, timeSeconds: 22 }], '2026-01-15T00:00:00.000Z');
  const pairs = async () => {
    const songs = await deps.streamSongs.findByStreamId(streamId);
    const times = await deps.timestamps.getApproved('new', 7);
    return times.map((t) => `${songs[t.songIndex]?.title_snapshot}=${t.timeSeconds}`);
  };
  return { deps, sqlite, streamId, pairs };
}

describe('replaceSetlist と時刻', () => {
  it('途中に曲を足しても、時刻は元の曲に付いたまま', async () => {
    const { deps, streamId, pairs } = await setup();
    const r = await replaceSetlist(deps, { streamId, songsText: 'A / x\nNEW / x\nB / x\nC / x' });
    assert.deepEqual(await pairs(), ['A=100', 'B=200', 'C=300']);
    assert.deepEqual(r.timestamps, { moved: 2, detached: 0 });
  });

  it('並べ替えると時刻も一緒に動く', async () => {
    const { deps, streamId, pairs } = await setup();
    await replaceSetlist(deps, { streamId, songsText: 'C / x\nA / x\nB / x' });
    assert.deepEqual(await pairs(), ['C=300', 'A=100', 'B=200']);
  });

  it('曲を消すと、その時刻だけ外れて記録は残る', async () => {
    const { deps, sqlite, streamId, pairs } = await setup();
    const r = await replaceSetlist(deps, { streamId, songsText: 'A / x\nC / x' });
    assert.deepEqual(await pairs(), ['A=100', 'C=300']);
    assert.deepEqual(r.timestamps, { moved: 1, detached: 1 });
    const kept = sqlite.prepare(`SELECT time_seconds t, reviewer_note n FROM community_timestamps WHERE status = 'rejected'`).all();
    assert.equal(kept.length, 1);
    assert.equal(kept[0].t, 200);
    assert.match(String(kept[0].n), /2曲目/);
  });

  it('曲名の訂正では時刻を失わない', async () => {
    const { deps, streamId, pairs } = await setup();
    await replaceSetlist(deps, { streamId, songsText: 'A / x\nB2 / x\nC / x' });
    assert.deepEqual(await pairs(), ['A=100', 'B2=200', 'C=300']);
  });

  it('承認待ちの投稿も一緒に動き、別の枠・別チャンネルは動かない', async () => {
    const { deps, streamId } = await setup();
    await deps.timestamps.insert({ channelCode: 'new', streamIndex: 7, songIndex: 2, timeSeconds: 305 });
    await replaceSetlist(deps, { streamId, songsText: 'NEW / x\nA / x\nB / x\nC / x' });
    const pending = await deps.timestamps.list({ status: 'pending' });
    assert.deepEqual(pending.map((t) => [t.songIndex, t.timeSeconds]), [[3, 305]]);
    assert.equal((await deps.timestamps.getApproved('old', 7))[0].songIndex, 1);
    assert.equal((await deps.timestamps.getApproved('new', 8))[0].songIndex, 1);
  });

  it('同じ歌枠を登録し直した場合も時刻は曲に付いたまま', async () => {
    const { deps, pairs } = await setup();
    await addStream(deps, { ...INPUT, songsText: 'NEW / x\nA / x\nB / x\nC / x' });
    assert.deepEqual(await pairs(), ['A=100', 'B=200', 'C=300']);
  });
});
