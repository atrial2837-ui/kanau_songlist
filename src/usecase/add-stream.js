/**
 * @module usecase/add-stream
 * @description 歌枠追加 UseCase。
 *
 * 根拠となる既存コード:
 *   - functions/api/admin/[[path]].js:256-327 (addStream 関数)
 *   - admin-server/server.js:256-424 (同等部分)
 *
 * @副作用 なし (Repository への読み書きのみ)
 */

import { normalize } from '../domain/shared/text.js';
import { ValidationError } from '../domain/error/validation-error.js';
import { assertSourceIndexAvailable, moveTimestampsToIndex } from './change-source-index.js';
import { resolveSetlistSongs, writeSetlist } from './resolve-setlist-songs.js';
import { runAtomically } from './run-atomically.js';
import { carryTimestamps } from './timestamp/carry-timestamps.js';

/**
 * @typedef {object} AddStreamDeps
 * @property {import('../domain/port/repositories/channel-repository.js').ChannelRepository} channels
 * @property {import('../domain/port/repositories/stream-repository.js').StreamRepository} streams
 * @property {import('../domain/port/repositories/stream-song-repository.js').StreamSongRepository} streamSongs
 * @property {import('../domain/port/repositories/song-repository.js').SongRepository} songs
 * @property {import('../domain/port/repositories/artist-repository.js').ArtistRepository} artists
 * @property {import('../domain/port/repositories/song-channel-stats-repository.js').SongChannelStatsRepository} stats
 * @property {import('../domain/port/clock.js').Clock} clock
 * @property {any} [timestamps] - 時刻の引き継ぎ先 (D1 のみ)
 * @property {(work: (tx: any) => Promise<any>) => Promise<any>} [atomically] - 一括実行 (D1 のみ)
 */

/**
 * @typedef {object} AddStreamInput
 * @property {string} channelCode    - チャンネルコード (例: 'new')
 * @property {string} streamedOn     - 配信日 YYYY-MM-DD
 * @property {string} [title]        - 配信タイトル (省略可)
 * @property {string} [url]          - 配信 URL (省略可)
 * @property {string} songsText      - セトリテキスト (改行区切り)
 * @property {number} [sourceIndex]  - 枠番号 (省略時は自動採番)
 */

/**
 * @typedef {object} AddStreamResult
 * @property {number} streamId  - 登録/更新された stream の ID
 * @property {number} count     - 登録された曲数
 */

/**
 * 配信日が YYYY-MM-DD 形式かどうかを検証する。
 *
 * 既存実装 (admin:259-260) に準拠。
 *
 * @param {string} streamedOn
 * @returns {string} 正規化済み配信日
 * @throws {ValidationError}
 */
function validateStreamedOn(streamedOn) {
  const normalized = normalize(streamedOn);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    throw new ValidationError('配信日は YYYY-MM-DD で入力してください');
  }
  return normalized;
}

/**
 * URL キーを生成する。
 *
 * URL が指定されていればそれを使い、なければ "channelCode:streamedOn:title" を使う。
 * 既存実装 (admin:266) の inline ロジック。
 *
 * @param {string} url         - 正規化済み URL (空文字の場合あり)
 * @param {string} channelCode - チャンネルコード
 * @param {string} streamedOn  - YYYY-MM-DD
 * @param {string} title       - 正規化済みタイトル
 * @returns {string}
 */
function buildUrlKey(url, channelCode, streamedOn, title) {
  return url || `${channelCode}:${streamedOn}:${title}`;
}

/**
 * 歌枠を追加する (既存歌枠の上書きを含む)。
 *
 * 既存実装 (admin:256-327) に準拠した処理手順:
 *   1. channelCode でチャンネルを検索 → 未知なら ValidationError
 *   2. streamedOn を YYYY-MM-DD 形式で検証 → 不正なら ValidationError
 *   3. songsText を改行分割し空行除去 → 空なら ValidationError
 *   4. urlKey を生成
 *   5. 既存 stream を findByChannelDateUrlKey で検索
 *   6. sourceIndex を決定 (入力値 → 既存の番号 → streams.nextSourceIndex)
 *      - 別の歌枠が使っている番号なら ValidationError
 *   7. 曲を登録し、新しい歌枠なら streams.insert
 *   8. セトリ・歌唱回数・歌枠情報・時刻を一括で書き換える (runAtomically)
 *   9. { streamId, count } を返す
 *
 * @param {AddStreamDeps} deps
 * @param {AddStreamInput} input
 * @returns {Promise<AddStreamResult>}
 */
export async function addStream(deps, input) {
  // 1. チャンネル検索
  const channel = await deps.channels.findByCode(input.channelCode);
  if (!channel) {
    throw new ValidationError(`unknown channel: ${input.channelCode}`);
  }

  // 2. 配信日バリデーション
  const streamedOn = validateStreamedOn(input.streamedOn);

  // 3. 曲リスト解析
  const lines = String(input.songsText ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (!lines.length) {
    throw new ValidationError('曲リストが空です');
  }

  // 4. urlKey 生成
  const url = normalize(input.url ?? '');
  const title = normalize(input.title ?? '');
  const urlKey = buildUrlKey(url, channel.code, streamedOn, title);

  const now = deps.clock.now().toISOString();

  // 5. 既存 stream 検索
  const existing = await deps.streams.findByChannelDateUrlKey(channel.id, streamedOn, urlKey);

  // 6. sourceIndex 決定 (指定なしの上書きは、今の番号を保つ)
  const sourceIndex =
    Number(input.sourceIndex) ||
    existing?.source_index ||
    (await deps.streams.nextSourceIndex(channel.id));
  if (sourceIndex !== existing?.source_index) {
    await assertSourceIndexAvailable(deps, {
      channelId: channel.id, sourceIndex, streamId: existing?.id,
    });
  }

  // 7. 曲の登録を先に済ませる。ここで失敗しても、今のセトリは残る
  const oldSongIds = existing
    ? (await deps.streamSongs.findByStreamId(existing.id)).map((r) => r.song_id ?? null)
    : [];
  const rows = await resolveSetlistSongs(deps, lines, now);

  // 新しい歌枠は、セトリ行に入れる id が要るので先に作る。
  // この後で失敗しても、同じ内容で登録し直せば既存の枠として上書きされる。
  const streamId = existing
    ? existing.id
    : (await deps.streams.insert({
      channelId: channel.id,
      sourceIndex,
      streamedOn,
      title,
      url,
      urlKey,
      songCount: lines.length,
      createdAt: now,
    })).id;

  // 8. セトリ・歌唱回数・時刻は、全部反映するか、まったく変えないかのどちらかにする
  await runAtomically(deps, async (tx) => {
    await writeSetlist(tx, { streamId, channelId: channel.id, oldSongIds, rows, now });
    if (!existing) return;

    await tx.streams.update(streamId, {
      source_index: sourceIndex,
      title,
      url,
      song_count: lines.length,
    });
    // 時刻は今の枠番号で探すので、曲順を合わせてから新しい番号へ移す
    await carryTimestamps(tx, {
      channelCode: channel.code,
      streamIndex: existing.source_index,
      oldSongIds,
      newSongIds: rows.map((r) => r.songId),
      now,
    });
    await moveTimestampsToIndex(tx, {
      channelCode: channel.code, from: existing.source_index, to: sourceIndex,
    });
  });

  return { streamId, count: lines.length };
}
