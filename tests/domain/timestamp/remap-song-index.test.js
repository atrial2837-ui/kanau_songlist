import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { remapSongIndexes } from '../../../src/domain/timestamp/remap-song-index.js';

describe('remapSongIndexes', () => {
  const cases = [
    ['変更なし', [1, 2, 3], [1, 2, 3], [0, 1, 2]],
    ['途中に追加', [1, 2, 3], [1, 9, 2, 3], [0, 2, 3]],
    ['先頭に追加', [1, 2], [9, 1, 2], [1, 2]],
    ['途中を削除', [1, 2, 3], [1, 3], [0, null, 1]],
    ['並べ替え', [1, 2, 3, 4], [1, 4, 2, 3], [0, 2, 3, 1]],
    ['同じ曲が2回ある枠は出てきた順', [5, 7, 5], [9, 5, 7, 5], [1, 2, 3]],
    ['曲名の訂正（1曲だけ ID が変わる）は時刻を引き継ぐ', [1, 2, 3], [1, 8, 3], [0, 1, 2]],
    ['続けて2曲訂正', [1, 2, 3, 4], [1, 8, 9, 4], [0, 1, 2, 3]],
    ['末尾を消して先頭に足したときは、別の曲に結ばない', [1, 2, 3], [9, 1, 2], [1, 2, null]],
    ['訂正と追加が同じ場所なら、どれか決められないので外す', [1, 2, 3], [1, 8, 9, 3], [0, null, 3]],
    ['曲 ID の無い行も前後から引き継ぐ', [1, null, 3], [1, 2, 3], [0, 1, 2]],
    ['全曲入れ替え（同数）', [1, 2], [8, 9], [0, 1]],
    ['旧セトリが空', [], [1], []],
  ];
  for (const [name, before, after, expected] of cases) {
    it(name, () => assert.deepEqual(remapSongIndexes(before, after), expected));
  }
});
