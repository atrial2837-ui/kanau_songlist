import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
globalThis.location ??= { origin: 'https://example.test', pathname: '/', search: '' };
globalThis.window ??= { location: globalThis.location, addEventListener: () => {} };
const { createListQueue } = await import('../../docs/js/player/list-queue.js');

const ITEMS = [
  { kind: 'stream', stream: { url: 'https://youtu.be/aaaaaaaaaaa', title: '<b>歌枠</b>', date: '2026-01-01', index: 1 } },
  { kind: 'mv', video: { url: 'https://youtu.be/bbbbbbbbbbb', title: '動画B' } },
];

let opened;
let queue;
beforeEach(() => {
  store.clear();
  opened = [];
  // 本物と同じく、開くたびに「キュー以外から開かれたら解除」を通す
  queue = createListQueue({
    openStreamViewer: (stream, resumeAt) => { queue.releaseUnlessNavigating(); opened.push([stream.title, !!stream.isMv, resumeAt]); },
  });
});

describe('再生キュー', () => {
  it('順に進み、最後まで行ったら止まる', () => {
    queue.playMyList({ name: 'L', items: ITEMS });
    assert.equal(queue.advance(), true);
    assert.equal(queue.advance(), true);
    assert.deepEqual(opened, [['<b>歌枠</b>', false, 0], ['動画B', true, 0]]);
  });

  it('リピート ON なら先頭へ戻る', () => {
    store.set('kanauListRepeat', '1');
    queue.playMyList({ items: ITEMS, idx: 1 });
    queue.advance();
    assert.deepEqual(opened.map(([title]) => title), ['動画B', '<b>歌枠</b>']);
  });

  it('別の動画を直接開くとキューは解除される', () => {
    queue.playMyList({ items: ITEMS });
    queue.releaseUnlessNavigating();
    assert.equal(queue.current, null);
    assert.equal(queue.advance(), false);
    assert.equal(queue.sectionHtml(), '');
  });

  it('音楽キューは URL の無いものを除き、再生位置を引き継ぐ', () => {
    assert.equal(queue.openMusicQueue([{ title: 'URLなし' }]), false);
    assert.equal(queue.openMusicQueue([ITEMS[1].video, { url: 'x', _stream: ITEMS[0].stream }], 1, 42), true);
    assert.deepEqual(opened, [['<b>歌枠</b>', false, 42]]);
  });

  it('範囲外の番号は丸め、空のリストでは何もしない', () => {
    queue.playMyList({ items: [] });
    assert.equal(queue.current, null);
    queue.playMyList({ items: ITEMS, idx: 99 });
    assert.equal(queue.current.idx, 1);
  });

  it('タイトルはエスケープして表示する', () => {
    queue.playMyList({ items: ITEMS });
    assert.ok(!queue.sectionHtml().includes('<b>歌枠'));
    assert.match(queue.sectionHtml(), /1 \/ 2/);
  });
});
