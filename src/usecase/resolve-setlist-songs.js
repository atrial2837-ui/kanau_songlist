/**
 * @module usecase/resolve-setlist-songs
 * @description セトリの各行を解析して曲を登録し、stream_songs に入れる行を作る。
 *
 * 曲・アーティストの登録だけを行い、歌枠・セトリ・歌唱回数には触れない。
 * ここで失敗しても今あるセトリは変わらず、同じ内容で保存し直せば続きから進む。
 */

import { splitSongLine } from '../domain/stream/setlist-parser.js';
import { upsertSong } from './upsert-song.js';

/**
 * @typedef {Omit<import('../domain/port/repositories/stream-song-repository.js').NewStreamSong, 'streamId'> & { songId: number }} ResolvedSetlistRow
 */

/**
 * @param {import('./upsert-song.js').UpsertSongDeps} deps
 * @param {string[]} lines - 空行を除いたセトリの行
 * @param {string} now - ISO 8601
 * @returns {Promise<ResolvedSetlistRow[]>}
 */
export async function resolveSetlistSongs(deps, lines, now) {
  /** @type {ResolvedSetlistRow[]} */
  const rows = [];
  for (const [i, line] of lines.entries()) {
    const parsed = splitSongLine(line);
    const song = await upsertSong(
      { songs: deps.songs, artists: deps.artists, clock: deps.clock },
      {
        title: parsed.title,
        artist: parsed.artist,
        displayKey: parsed.displayKey || undefined,
        genre: parsed.genre || undefined,
      },
    );
    rows.push({
      songId: song.id,
      position: i + 1,
      rawText: parsed.raw,
      titleSnapshot: parsed.title,
      artistSnapshot: parsed.artist || null,
      songKeySnapshot: song.songKey,
      createdAt: now,
    });
  }
  return rows;
}

/**
 * 歌枠のセトリ行と歌唱回数を書き換える。runAtomically の中で呼ぶ。
 *
 * @param {Pick<import('./add-stream.js').AddStreamDeps, 'streamSongs'|'stats'>} tx
 * @param {object} input
 * @param {number} input.streamId
 * @param {number} input.channelId
 * @param {Array<number|null>} input.oldSongIds - 今のセトリの曲 ID。新しい歌枠なら空
 * @param {ResolvedSetlistRow[]} input.rows
 * @param {string} input.now
 * @returns {Promise<void>}
 */
export async function writeSetlist(tx, { streamId, channelId, oldSongIds, rows, now }) {
  const counted = /** @type {number[]} */ (oldSongIds.filter((id) => id != null));
  if (counted.length) await tx.stats.decrementBySongIds(counted, channelId, now);
  await tx.streamSongs.deleteByStreamId(streamId);
  await tx.streamSongs.insertBatch(rows.map((row) => ({ streamId, ...row })));
  for (const row of rows) await tx.stats.upsertIncrement(row.songId, channelId, now);
}
