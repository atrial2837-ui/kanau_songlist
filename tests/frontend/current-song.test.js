import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { currentSongIndex, songStartTimes } from '../../docs/js/player/current-song.js';

describe('currentSongIndex', () => {
  it('始まった曲のうち、いちばん最近始まったものを選ぶ', () => {
    const times = [100, 200, 300];
    assert.equal(currentSongIndex(times, 99), -1);
    assert.equal(currentSongIndex(times, 100), 0);
    assert.equal(currentSongIndex(times, 250), 1);
    assert.equal(currentSongIndex(times, 9999), 2);
  });

  it('お試し曲が最後にまとめてある枠でも、時刻の順で選ぶ', () => {
    const times = [100, 300, 500, 200, 400];
    assert.deepEqual([150, 250, 350, 450, 600].map((s) => currentSongIndex(times, s)), [0, 3, 1, 4, 2]);
  });

  it('時刻の無い曲は飛ばし、0秒は時刻として扱う', () => {
    assert.equal(currentSongIndex([0, null, 300], 200), 0);
    assert.equal(currentSongIndex([null, null], 200), -1);
    assert.equal(currentSongIndex([], 200), -1);
  });
});

describe('songStartTimes', () => {
  it('承認済み → 静的データ → 自分用メモの順に使う', () => {
    const songs = [{ t: 10 }, { t: 20 }, {}, {}];
    const approved = { 0: [{ timeSeconds: 11 }, { timeSeconds: 99 }] };
    assert.deepEqual(songStartTimes(songs, approved, { 1: 22, 2: 33 }), [11, 20, 33, null]);
  });
});
