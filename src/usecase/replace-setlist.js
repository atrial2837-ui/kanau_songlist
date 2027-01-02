/**
 * @module usecase/replace-setlist
 * @description 既存歌枠のセトリを全置換する UseCase。
 * stream_id で歌枠を直接特定し、旧セトリを削除して新セトリを登録する。
 * 歌枠のメタ情報 (title / url / streamed_on) は変更しない。
 * 登録済みの時刻は曲と一緒に動かす (carryTimestamps)。
 * 途中で失敗した場合、セトリは保存前のまま残る (runAtomically)。
 */

import { NotFoundError } from '../domain/error/not-found-error.js';
import { ValidationError } from '../domain/error/validation-error.js';
import { resolveSetlistSongs, writeSetlist } from './resolve-setlist-songs.js';
import { runAtomically } from './run-atomically.js';
import { carryTimestamps } from './timestamp/carry-timestamps.js';

/**
 * @typedef {object} ReplaceSetlistInput
 * @property {number|string} streamId
 * @property {string} songsText  - 改行区切りのセトリテキスト
 */

/**
 * @param {import('./add-stream.js').AddStreamDeps} deps
 * @param {ReplaceSetlistInput} input
 * @returns {Promise<{ streamId: number, count: number, timestamps: { moved: number, detached: number } }>}
 */
export async function replaceSetlist(deps, input) {
  const stream = await deps.streams.findById(Number(input.streamId));
  if (!stream) throw new NotFoundError('stream not found');

  const allChannels = await deps.channels.findAll();
  const channel = allChannels.find((c) => c.id === stream.channel_id);
  if (!channel) throw new NotFoundError('channel not found for stream');

  const lines = String(input.songsText ?? '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) throw new ValidationError('曲リストが空です');

  const now = deps.clock.now().toISOString();

  const oldSongIds = (await deps.streamSongs.findByStreamId(stream.id)).map((r) => r.song_id ?? null);

  // 曲の登録を先に済ませる。ここで失敗しても、今のセトリは残る
  const rows = await resolveSetlistSongs(deps, lines, now);

  // セトリ・歌唱回数・曲数・時刻は、全部反映するか、まったく変えないかのどちらかにする
  const timestamps = await runAtomically(deps, async (tx) => {
    await writeSetlist(tx, { streamId: stream.id, channelId: channel.id, oldSongIds, rows, now });
    await tx.streams.update(stream.id, {
      source_index: stream.source_index,
      title: stream.title,
      url: stream.url,
      song_count: lines.length,
    });
    return carryTimestamps(tx, {
      channelCode: channel.code,
      streamIndex: stream.source_index,
      oldSongIds,
      newSongIds: rows.map((r) => r.songId),
      now,
    });
  });

  return { streamId: stream.id, count: lines.length, timestamps };
}
