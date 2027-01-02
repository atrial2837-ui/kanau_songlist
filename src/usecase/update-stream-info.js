/**
 * @module usecase/update-stream-info
 * @description 歌枠のメタ情報 (title / url / streamed_on / source_index) を更新する UseCase。
 * セトリ (stream_songs / stats) は変更しない。
 * 枠番号を変えたときは、番号で結び付いている時刻も一緒に移す。
 */

import { normalize } from '../domain/shared/text.js';
import { NotFoundError } from '../domain/error/not-found-error.js';
import { ValidationError } from '../domain/error/validation-error.js';
import { assertSourceIndexAvailable, moveTimestampsToIndex } from './change-source-index.js';
import { runAtomically } from './run-atomically.js';

/**
 * @typedef {object} UpdateStreamInfoInput
 * @property {number|string} streamId
 * @property {string} [title]
 * @property {string} [url]
 * @property {string} [streamedOn]   - YYYY-MM-DD
 * @property {number|string} [sourceIndex]
 */

/**
 * @param {import('./add-stream.js').AddStreamDeps} deps
 * @param {UpdateStreamInfoInput} input
 * @returns {Promise<{ ok: true, streamId: number }>}
 */
export async function updateStreamInfo(deps, input) {
  const stream = await deps.streams.findById(Number(input.streamId));
  if (!stream) throw new NotFoundError('stream not found');

  const title = input.title !== undefined ? normalize(String(input.title)) : (stream.title ?? '');
  const url = input.url !== undefined ? normalize(String(input.url)) : (stream.url ?? '');

  const streamedOn =
    input.streamedOn !== undefined ? String(input.streamedOn) : stream.streamed_on;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(streamedOn)) {
    throw new ValidationError('配信日は YYYY-MM-DD で入力してください');
  }

  const sourceIndex =
    input.sourceIndex !== undefined
      ? (Number(input.sourceIndex) || null)
      : stream.source_index;

  const indexChanged = sourceIndex !== stream.source_index;
  if (indexChanged && !sourceIndex) {
    throw new ValidationError('枠番号は空にできません（登録済みの時刻と結び付かなくなるため）');
  }

  let channelCode = '';
  if (indexChanged) {
    await assertSourceIndexAvailable(deps, {
      channelId: stream.channel_id, sourceIndex: Number(sourceIndex), streamId: stream.id,
    });
    const channel = (await deps.channels.findAll()).find((c) => c.id === stream.channel_id);
    if (!channel) throw new NotFoundError('channel not found for stream');
    channelCode = channel.code;
  }

  await runAtomically(deps, async (tx) => {
    await tx.streams.updateInfo(stream.id, {
      title: title || null,
      url: url || null,
      streamed_on: streamedOn,
      source_index: sourceIndex,
    });
    if (indexChanged) {
      await moveTimestampsToIndex(tx, { channelCode, from: stream.source_index, to: sourceIndex });
    }
  });

  return { ok: true, streamId: stream.id };
}
