/**
 * @module usecase/change-source-index
 * @description 歌枠の枠番号に関する確認と、番号を変えたときの時刻の引っ越し。
 *
 * 時刻 (community_timestamps) は枠の ID ではなく「チャンネル + 枠番号」で枠と結び付く。
 * そのため番号だけを変えると時刻が元の番号に取り残され、番号が重なると別の枠の時刻が混ざる。
 */

import { ValidationError } from '../domain/error/validation-error.js';

/**
 * 同じチャンネルの別の歌枠が、その枠番号を使っていないことを確かめる。
 *
 * @param {{ streams: import('../domain/port/repositories/stream-repository.js').StreamRepository }} deps
 * @param {{ channelId: number, sourceIndex: number, streamId?: number|null }} target
 * @returns {Promise<void>}
 */
export async function assertSourceIndexAvailable(deps, { channelId, sourceIndex, streamId = null }) {
  const streams = await deps.streams.findAllByChannel(channelId);
  const other = streams.find((s) => s.source_index === sourceIndex && s.id !== streamId);
  if (other) {
    throw new ValidationError(
      `枠番号 ${sourceIndex} は別の歌枠（${other.streamed_on} ${other.title || ''}）が使っています`,
    );
  }
}

/**
 * 枠番号が変わったときに、登録済みの時刻を新しい番号へ移す。
 *
 * @param {{ timestamps?: { moveStreamIndex?: (channelCode: string, fromIndex: number, toIndex: number) => Promise<void> } }} deps
 * @param {{ channelCode: string, from: number|null|undefined, to: number|null|undefined }} change
 * @returns {Promise<void>}
 */
export async function moveTimestampsToIndex(deps, { channelCode, from, to }) {
  if (!from || !to || from === to) return;
  await deps.timestamps?.moveStreamIndex?.(channelCode, from, to);
}
