/**
 * @module usecase/timestamp/carry-timestamps
 * @description セトリの書き換えに合わせて、登録済みの時刻を曲と一緒に動かす。
 */

import { remapSongIndexes } from '../../domain/timestamp/remap-song-index.js';

/**
 * @param {object} deps
 * @param {{ moveSongIndexes?: (channelCode: string, streamIndex: number, mapping: Array<number|null>, reviewedAt: string) => Promise<{ moved: number, detached: number }> }} [deps.timestamps]
 * @param {object} input
 * @param {string} input.channelCode
 * @param {number|null|undefined} input.streamIndex - 枠番号。未設定の枠には時刻が無い
 * @param {Array<number|null>} input.oldSongIds - 書き換え前の曲 ID (並び順)
 * @param {Array<number|null>} input.newSongIds - 書き換え後の曲 ID (並び順)
 * @param {string} input.now - ISO 8601
 * @returns {Promise<{ moved: number, detached: number }>}
 *   moved: 別の曲順へ移した時刻の数 / detached: 曲が消えたため外した時刻の数
 */
export async function carryTimestamps(deps, { channelCode, streamIndex, oldSongIds, newSongIds, now }) {
  const none = { moved: 0, detached: 0 };
  if (!deps.timestamps?.moveSongIndexes || !streamIndex || !oldSongIds.length) return none;

  const mapping = remapSongIndexes(oldSongIds, newSongIds);
  if (mapping.every((to, from) => to === from)) return none;

  return deps.timestamps.moveSongIndexes(channelCode, streamIndex, mapping, now);
}
