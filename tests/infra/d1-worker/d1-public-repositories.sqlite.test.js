/**
 * @module tests/infra/d1-worker/d1-public-repositories.sqlite.test
 * @description 公開 API 用 Repository (song_requests / community_timestamps) を
 * 実際の SQLite (node:sqlite) で検証する。
 */

import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { D1WorkerClient } from '../../../src/infra/d1-worker/d1-worker-client.js';
import { D1SongRequestRepository } from '../../../src/infra/d1-worker/d1-song-request-repository.js';
import { D1TimestampRepository } from '../../../src/infra/d1-worker/d1-timestamp-repository.js';
import { createSqliteD1 } from './sqlite-d1.js';

/** @type {Array<() => void>} */
const cleanups = [];
afterEach(() => {
  while (cleanups.length) cleanups.pop()();
});

function setup() {
  const { db, close } = createSqliteD1();
  cleanups.push(close);
  const client = new D1WorkerClient(db);
  return {
    client,
    songRequests: new D1SongRequestRepository(client),
    timestamps: new D1TimestampRepository(client),
  };
}

describe('D1SongRequestRepository (sqlite)', () => {
  it('投稿・取得・投票・取り消し・削除が動く', async () => {
    const { songRequests } = setup();

    const created = await songRequests.insert({
      title: 'テスト曲',
      artist: '歌手',
      url: 'https://example.com',
      requesterName: '名無し',
      ownerTokenHash: 'HASH',
    });
    assert.ok(created.id > 0);
    assert.equal(created.voteCount, 1);
    assert.equal(created.ownerTokenHash, 'HASH');

    const found = await songRequests.findById(created.id);
    assert.equal(found.title, 'テスト曲');
    assert.equal(found.artist, '歌手');

    const voted = await songRequests.incrementVote(created.id);
    assert.equal(voted.voteCount, 2);
    const unvoted = await songRequests.decrementVote(created.id);
    assert.equal(unvoted.voteCount, 1);
    // 0 未満にはならない
    await songRequests.decrementVote(created.id);
    const floored = await songRequests.decrementVote(created.id);
    assert.equal(floored.voteCount, 0);

    const updated = await songRequests.update(created.id, { status: 'practicing' });
    assert.equal(updated.status, 'practicing');

    assert.equal(await songRequests.delete(created.id), true);
    assert.equal(await songRequests.findById(created.id), null);
    assert.equal(await songRequests.delete(created.id), false);
  });

  it('listOpen は投票数降順・作成日時降順で返す', async () => {
    const { songRequests } = setup();
    const a = await songRequests.insert({ title: 'A' });
    const b = await songRequests.insert({ title: 'B' });
    await songRequests.incrementVote(b.id);
    await songRequests.incrementVote(b.id);

    const list = await songRequests.listOpen({ limit: 10 });
    assert.deepEqual(list.map((x) => x.title), ['B', 'A']);
    assert.equal(list[0].voteCount, 3);
    assert.equal(list[1].id, a.id);
  });
});

describe('D1TimestampRepository (sqlite)', () => {
  it('投稿・承認・取得・削除が動く', async () => {
    const { timestamps } = setup();

    const pending = await timestamps.insert({
      channelCode: 'new',
      streamIndex: 1,
      songIndex: 0,
      timeSeconds: 120,
      submitterNote: 'メモ',
    });
    assert.equal(pending.status, 'pending');
    assert.equal(pending.submitterNote, 'メモ');

    const approved = await timestamps.updateStatus(pending.id, {
      status: 'approved',
      reviewerNote: 'OK',
      reviewedAt: '2026-01-01T00:00:00.000Z',
    });
    assert.equal(approved.status, 'approved');
    assert.equal(approved.reviewedAt, '2026-01-01T00:00:00.000Z');

    const rows = await timestamps.getApproved('new', 1);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].timeSeconds, 120);

    assert.equal(await timestamps.count('approved'), 1);
    assert.equal(await timestamps.count('pending'), 0);
    assert.equal(await timestamps.count(), 1);

    const list = await timestamps.list({ status: 'approved', limit: 10, offset: 0 });
    assert.equal(list.length, 1);

    await timestamps.delete(pending.id);
    assert.equal(await timestamps.count(), 0);
  });

  it('replaceApproved は同じ枠の承認済みだけを置き換える', async () => {
    const { timestamps } = setup();

    // 別枠の承認済み + 同じ枠の pending は残る
    await timestamps.insert({ channelCode: 'new', streamIndex: 2, songIndex: 0, timeSeconds: 10 });
    await timestamps.insert({ channelCode: 'new', streamIndex: 1, songIndex: 9, timeSeconds: 99 });
    const sameStreamPending = await timestamps.insert({
      channelCode: 'new', streamIndex: 1, songIndex: 8, timeSeconds: 88,
    });

    const count = await timestamps.replaceApproved(
      'new',
      1,
      [{ songIndex: 1, timeSeconds: 30 }, { songIndex: 0, timeSeconds: 20 }],
      '2026-01-01T00:00:00.000Z',
      '手動',
    );
    assert.equal(count, 2);

    const approved = await timestamps.getApproved('new', 1);
    assert.deepEqual(approved.map((r) => [r.songIndex, r.timeSeconds]), [[0, 20], [1, 30]]);

    // 別枠は残っている
    assert.equal((await timestamps.list({ status: 'pending', limit: 10 })).some((r) => r.id === sameStreamPending.id), true);

    const coverage = await timestamps.countApprovedByChannel('new');
    assert.deepEqual(coverage, [{ streamIndex: 1, count: 2 }]);
  });
});
