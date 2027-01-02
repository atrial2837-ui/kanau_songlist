/**
 * @file tests/usecase/public-submissions.sqlite.test.js
 * @description 時刻の提案・承認と曲リクエストの UseCase を、実際の SQL で確かめる。
 */
import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { submitTimestamp } from '../../src/usecase/timestamp/submit-timestamp.js';
import { reviewTimestamp } from '../../src/usecase/timestamp/review-timestamp.js';
import { getApprovedTimestamps } from '../../src/usecase/timestamp/get-approved-timestamps.js';
import { listTimestampSubmissions } from '../../src/usecase/timestamp/list-timestamp-submissions.js';
import { submitSongRequest } from '../../src/usecase/song-request/submit-song-request.js';
import { listSongRequests } from '../../src/usecase/song-request/list-song-requests.js';
import { ValidationError } from '../../src/domain/error/validation-error.js';
import { NotFoundError } from '../../src/domain/error/not-found-error.js';
import { createD1WorkerDeps } from '../../src/infra/wire/d1-worker-deps.js';
import { createSqliteD1 } from '../infra/d1-worker/sqlite-d1.js';

let sqlite;
let close;
let deps;
beforeEach(() => {
  const d1 = createSqliteD1({ seedChannels: true });
  ({ sqlite, close } = d1);
  deps = createD1WorkerDeps({ DB: d1.db });
});
afterEach(() => close());

const TIME = { channelCode: 'new', streamIndex: 7, songIndex: 2, timeSeconds: 305 };
const approved = () => getApprovedTimestamps(deps, { channelCode: 'new', streamIndex: 7 });

describe('時刻の提案と承認', () => {
  it('提案は承認するまで公開されない', async () => {
    const item = await submitTimestamp(deps, { ...TIME, submitterNote: '  ここです ' });
    assert.ok(item.isPending());
    assert.equal(item.submitterNote, 'ここです');
    assert.deepEqual(await approved(), []);

    const reviewed = await reviewTimestamp(deps, { id: item.id, action: 'approved', reviewerNote: ' ok ' });
    assert.ok(reviewed.isApproved());
    assert.equal(reviewed.reviewerNote, 'ok');
    assert.ok(reviewed.reviewedAt);
    assert.deepEqual((await approved()).map((t) => t.timeSeconds), [305]);
  });

  it('却下した提案は公開されない', async () => {
    const item = await submitTimestamp(deps, TIME);
    await reviewTimestamp(deps, { id: item.id, action: 'rejected' });
    assert.deepEqual(await approved(), []);
  });

  it('無い提案は NotFoundError、知らない操作は ValidationError', async () => {
    await assert.rejects(reviewTimestamp(deps, { id: 999, action: 'approved' }), NotFoundError);
    await assert.rejects(reviewTimestamp(deps, { id: 1, action: 'pending' }), ValidationError);
  });

  for (const [name, patch] of [
    ['チャンネル', { channelCode: 'other' }],
    ['負の枠番号', { streamIndex: -1 }],
    ['小数の曲番号', { songIndex: 1.5 }],
    ['負の時刻', { timeSeconds: -1 }],
    ['24時間を超える時刻', { timeSeconds: 86401 }],
    ['文字列でないコメント', { submitterNote: 1 }],
    ['長すぎるコメント', { submitterNote: 'あ'.repeat(201) }],
  ]) {
    it(`不正な入力は登録しない: ${name}`, async () => {
      await assert.rejects(submitTimestamp(deps, { ...TIME, ...patch }), ValidationError);
      assert.equal(await deps.timestamps.count(), 0);
    });
  }

  it('一覧は状態で絞り込み、ページに分けて返す', async () => {
    for (let i = 0; i < 5; i++) await submitTimestamp(deps, { ...TIME, songIndex: i });
    await reviewTimestamp(deps, { id: 1, action: 'approved' });
    const first = await listTimestampSubmissions(deps, { status: 'pending', limit: 3 });
    const second = await listTimestampSubmissions(deps, { status: 'pending', limit: 3, page: 2 });
    assert.equal(first.total, 4);
    assert.equal(first.items.length, 3);
    assert.equal(second.items.length, 1);
    assert.equal((await listTimestampSubmissions(deps, { status: 'unknown', limit: 9999 })).total, 5);
    assert.equal((await listTimestampSubmissions(deps, { limit: 9999, page: -1 })).limit, 100);
  });
});

describe('曲リクエスト', () => {
  it('入力を整えて登録し、取り消し用の鍵はハッシュだけ保存する', async () => {
    const { item, ownerToken } = await submitSongRequest(deps, { title: ' ＡＢＣ   曲 ', artist: ' 歌手 ' });
    assert.equal(item.title, 'ABC 曲');
    assert.equal(item.artist, '歌手');
    const row = sqlite.prepare('SELECT owner_token_hash h FROM song_requests').get();
    assert.ok(row.h);
    assert.notEqual(row.h, ownerToken);
    assert.equal((await listSongRequests(deps)).length, 1);
  });

  for (const [name, input] of [
    ['曲名なし', { title: '  ' }],
    ['長い曲名', { title: 'a'.repeat(121) }],
    ['長い歌手名', { title: 'a', artist: 'a'.repeat(121) }],
    ['長い URL', { title: 'a', url: 'a'.repeat(2001) }],
    ['長い名前', { title: 'a', requesterName: 'a'.repeat(41) }],
  ]) {
    it(`不正な入力は登録しない: ${name}`, async () => {
      await assert.rejects(submitSongRequest(deps, input), ValidationError);
      assert.equal((await listSongRequests(deps)).length, 0);
    });
  }

  it('一覧の件数は 1〜200 に収める', async () => {
    const asked = [];
    const fake = { songRequests: { listOpen: async ({ limit }) => { asked.push(limit); return []; } } };
    for (const limit of [undefined, -5, 9999, 'x']) await listSongRequests(fake, { limit });
    assert.deepEqual(asked, [80, 1, 200, 80]);
  });
});
