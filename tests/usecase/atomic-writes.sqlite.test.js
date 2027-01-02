/**
 * @file tests/usecase/atomic-writes.sqlite.test.js
 * @description 保存が途中で失敗しても、登録済みのデータが消えたり半端に変わったりしないことを、
 * 実際の SQL で確かめる。
 */
import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { addStream } from '../../src/usecase/add-stream.js';
import { replaceSetlist } from '../../src/usecase/replace-setlist.js';
import { updateStreamInfo } from '../../src/usecase/update-stream-info.js';
import { mergeSongs } from '../../src/usecase/merge-songs.js';
import { ValidationError } from '../../src/domain/error/validation-error.js';
import { NotFoundError } from '../../src/domain/error/not-found-error.js';
import { createD1WorkerDeps } from '../../src/infra/wire/d1-worker-deps.js';
import { createSqliteD1 } from '../infra/d1-worker/sqlite-d1.js';

const AT = '2026-01-15T00:00:00.000Z';
const INPUT = { channelCode: 'new', streamedOn: '2026-01-15', title: '枠', url: 'https://example.com/1' };
const SETLIST = 'A / x\nB / x\nC / x';

let db;
let sqlite;
let close;
let deps;
let streamId;

beforeEach(async () => {
  ({ db, sqlite, close } = createSqliteD1({ seedChannels: true }));
  deps = createD1WorkerDeps({ DB: db });
  ({ streamId } = await addStream(deps, { ...INPUT, sourceIndex: 7, songsText: SETLIST }));
  await deps.timestamps.replaceApproved('new', 7, [
    { songIndex: 0, timeSeconds: 100 }, { songIndex: 1, timeSeconds: 200 }, { songIndex: 2, timeSeconds: 300 },
  ], AT);
});
afterEach(() => close());

/** 曲マスタ以外の、消えたら困るもの一式 */
function snapshot() {
  const all = (sql) => sqlite.prepare(sql).all().map((r) => ({ ...r }));
  return {
    streams: all('SELECT * FROM streams ORDER BY id'),
    setlist: all('SELECT * FROM stream_songs ORDER BY id'),
    stats: all('SELECT song_id, channel_id, sing_count FROM song_channel_stats ORDER BY song_id, channel_id'),
    times: all('SELECT * FROM community_timestamps ORDER BY id'),
  };
}

/** n 文目の書き込みで失敗する batch に差し替える */
function failBatchAt(n) {
  const original = db.batch;
  db.batch = (statements) => original(statements.map((stmt, i) => (
    i === n ? { _runRaw() { throw new Error('D1 error'); } } : stmt
  )));
  return () => { db.batch = original; };
}

/** 保存の最後の文で失敗させる */
function failLastStatement() {
  const original = db.batch;
  db.batch = (statements) => {
    db.batch = original;
    const undo = failBatchAt(statements.length - 1);
    return db.batch(statements).finally(undo);
  };
}

const times = async (index) => (await deps.timestamps.getApproved('new', index)).map((t) => [t.songIndex, t.timeSeconds]);

describe('セトリの保存が途中で失敗したとき', () => {
  it('曲の登録で失敗しても、セトリ・回数・時刻はそのまま', async () => {
    const before = snapshot();
    deps.songs.insert = async () => { throw new Error('network'); };
    await assert.rejects(replaceSetlist(deps, { streamId, songsText: `${SETLIST}\nNEW / x` }), /network/);
    assert.deepEqual(snapshot(), before);
  });

  for (const [name, arrange] of [
    ['最初の文', () => failBatchAt(0)],
    ['途中の文', () => failBatchAt(5)],
    ['最後の文', failLastStatement],
  ]) {
    it(`一括書き込みの${name}で失敗しても、セトリ・回数・時刻はそのまま`, async () => {
      const before = snapshot();
      arrange();
      await assert.rejects(replaceSetlist(deps, { streamId, songsText: `NEW / x\n${SETLIST}` }), /D1 error/);
      assert.deepEqual(snapshot(), before);
    });
  }

  it('失敗した後に同じ内容で保存し直すと、正しく反映される', async () => {
    const restore = failBatchAt(3);
    await assert.rejects(replaceSetlist(deps, { streamId, songsText: `NEW / x\n${SETLIST}` }));
    restore();
    await replaceSetlist(deps, { streamId, songsText: `NEW / x\n${SETLIST}` });
    assert.deepEqual((await deps.streamSongs.findByStreamId(streamId)).map((r) => r.title_snapshot), ['NEW', 'A', 'B', 'C']);
    assert.deepEqual(await times(7), [[1, 100], [2, 200], [3, 300]]);
    assert.deepEqual(snapshot().stats.map((r) => r.sing_count), [1, 1, 1, 1]);
  });

  it('歌枠の再登録で失敗しても、元の歌枠はそのまま', async () => {
    const before = snapshot();
    failLastStatement();
    await assert.rejects(addStream(deps, { ...INPUT, songsText: 'NEW / x' }), /D1 error/);
    assert.deepEqual(snapshot(), before);
  });

  it('新しい歌枠の登録で失敗しても、登録し直せば 1 枠だけできる', async () => {
    const input = { ...INPUT, url: 'https://example.com/2', songsText: 'D / x' };
    const restore = failBatchAt(0);
    await assert.rejects(addStream(deps, input));
    restore();
    const { streamId: retried } = await addStream(deps, input);
    assert.equal(snapshot().streams.length, 2);
    assert.equal((await deps.streamSongs.findByStreamId(retried)).length, 1);
    assert.equal((await deps.streams.findById(retried)).source_index, 8);
  });
});

describe('時刻の一括登録が途中で失敗したとき', () => {
  it('登録済みの時刻は消えない', async () => {
    const before = snapshot();
    await assert.rejects(deps.timestamps.replaceApproved('new', 7, [
      { songIndex: 0, timeSeconds: 1 }, { songIndex: 1, timeSeconds: null },
    ], AT));
    assert.deepEqual(snapshot(), before);
  });
});

describe('枠番号の変更', () => {
  it('updateStreamInfo で番号を変えると、時刻も新しい番号へ移る', async () => {
    await updateStreamInfo(deps, { streamId, sourceIndex: 9 });
    assert.deepEqual(await times(9), [[0, 100], [1, 200], [2, 300]]);
    assert.deepEqual(await times(7), []);
  });

  it('番号を変えなければ、タイトルだけ変わって時刻は動かない', async () => {
    await updateStreamInfo(deps, { streamId, title: '新しい題', sourceIndex: '7' });
    const stream = await deps.streams.findById(streamId);
    assert.equal(stream.title, '新しい題');
    assert.equal(stream.song_count, 3);
    assert.equal((await times(7)).length, 3);
  });

  it('別の歌枠が使っている番号は断り、何も変えない', async () => {
    await addStream(deps, { ...INPUT, url: 'https://example.com/2', sourceIndex: 9, songsText: 'D / x' });
    const before = snapshot();
    await assert.rejects(updateStreamInfo(deps, { streamId, sourceIndex: 9 }), ValidationError);
    await assert.rejects(
      addStream(deps, { ...INPUT, url: 'https://example.com/3', sourceIndex: 7, songsText: 'E / x' }),
      ValidationError,
    );
    assert.deepEqual(snapshot(), before);
  });

  it('別のチャンネルなら同じ番号を使える', async () => {
    await addStream(deps, { ...INPUT, channelCode: 'old', sourceIndex: 7, songsText: 'D / x' });
    assert.equal(snapshot().streams.length, 2);
  });

  it('番号を空にはできない', async () => {
    await assert.rejects(updateStreamInfo(deps, { streamId, sourceIndex: null }), ValidationError);
  });

  it('途中で失敗したら、番号も時刻も元のまま', async () => {
    const before = snapshot();
    failBatchAt(1);
    await assert.rejects(updateStreamInfo(deps, { streamId, sourceIndex: 9 }), /D1 error/);
    assert.deepEqual(snapshot(), before);
  });

  it('番号を指定しない再登録では、今の番号と時刻を保つ', async () => {
    await addStream(deps, { ...INPUT, songsText: `NEW / x\n${SETLIST}` });
    assert.equal((await deps.streams.findById(streamId)).source_index, 7);
    assert.deepEqual(await times(7), [[1, 100], [2, 200], [3, 300]]);
  });

  it('再登録で番号と曲順を同時に変えても、時刻は曲に付いたまま', async () => {
    await addStream(deps, { ...INPUT, sourceIndex: 12, songsText: 'C / x\nA / x\nB / x' });
    assert.deepEqual(await times(12), [[0, 300], [1, 100], [2, 200]]);
    assert.deepEqual(await times(7), []);
  });
});

describe('updateStreamInfo の入力チェック', () => {
  it('無い歌枠は NotFoundError', async () => {
    await assert.rejects(updateStreamInfo(deps, { streamId: 999, title: 'x' }), NotFoundError);
  });
  it('日付の形が違えば ValidationError', async () => {
    await assert.rejects(updateStreamInfo(deps, { streamId, streamedOn: '2026/01/15' }), ValidationError);
  });
});

describe('曲の統合', () => {
  const idOf = (title) => sqlite.prepare('SELECT id FROM songs WHERE title = ?').get(title).id;

  it('セトリと歌唱回数を移し、元の曲を消す', async () => {
    await addStream(deps, { ...INPUT, url: 'https://example.com/2', songsText: 'A / y\nA / y' });
    const source = sqlite.prepare(`SELECT s.id FROM songs s JOIN artists a ON a.id = s.artist_id WHERE a.name = 'y'`).get().id;
    const target = idOf('A');
    const result = await mergeSongs(deps, { sourceSongId: source, targetSongId: target });
    assert.equal(result.movedStreamSongs, 2);
    assert.equal(result.movedStats, 2);
    assert.ok(result.deletedArtistId);
    assert.equal(snapshot().stats.find((r) => r.song_id === target).sing_count, 3);
    assert.equal(await deps.songs.findById(source), null);
  });

  it('途中で失敗したら、何も変わらない', async () => {
    const before = snapshot();
    const songs = await deps.songs.findAll();
    failLastStatement();
    await assert.rejects(mergeSongs(deps, { sourceSongId: idOf('A'), targetSongId: idOf('B') }), /D1 error/);
    assert.deepEqual(snapshot(), before);
    assert.deepEqual(await deps.songs.findAll(), songs);
  });
});
