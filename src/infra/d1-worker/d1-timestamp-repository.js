/**
 * @module infra/d1-worker/d1-timestamp-repository
 * @description community_timestamps テーブルへの D1 Worker Binding 実装。
 */

import { TimestampSubmission } from '../../domain/timestamp/timestamp-submission.js';

export class D1TimestampRepository {
  /** @param {import('./d1-worker-client.js').D1WorkerClient} client */
  constructor(client) {
    this.client = client;
  }

  /**
   * 特定の配信枠の承認済みタイムスタンプを取得する。
   *
   * @param {string} channelCode
   * @param {number} streamIndex
   * @returns {Promise<TimestampSubmission[]>}
   */
  async getApproved(channelCode, streamIndex) {
    const rows = await this.client.query(
      `SELECT * FROM community_timestamps
       WHERE channel_code = ? AND stream_index = ? AND status = 'approved'
       ORDER BY song_index ASC, time_seconds ASC`,
      channelCode,
      streamIndex,
    );
    return rows.map(toEntity);
  }

  /**
   * チャンネル内の枠ごとに、承認済みタイムスタンプの件数を返す（管理者用）。
   *
   * 打刻ツールの歌枠プルダウンに「登録済み / 一部 / 未」を出すために使う。
   * 枠ごとに問い合わせると191回になるので、1クエリでまとめて数える。
   *
   * @param {string} channelCode
   * @returns {Promise<{streamIndex:number, count:number}[]>}
   */
  async countApprovedByChannel(channelCode) {
    const rows = await this.client.query(
      `SELECT stream_index, COUNT(*) AS n
         FROM community_timestamps
        WHERE channel_code = ? AND status = 'approved'
        GROUP BY stream_index`,
      channelCode,
    );
    return rows.map((row) => ({
      streamIndex: Number(row.stream_index),
      count: Number(row.n),
    }));
  }

  /**
   * 特定の配信枠の承認済みタイムスタンプを、渡した内容で置き換える（管理者用）。
   *
   * 管理画面の打刻ツールが1枠ぶんをまとめて登録するための操作。
   * 投稿→承認の2手を踏まず、最初から approved で入れる。
   * 打ち直しに対応するため、既存の承認済み行は先に消す。
   * pending / rejected の投稿には触れない（ユーザー投稿の履歴を残すため）。
   * 消した後に登録が失敗して時刻が無くなることがないよう、batch でまとめて実行する。
   *
   * @param {string} channelCode
   * @param {number} streamIndex
   * @param {{songIndex:number, timeSeconds:number}[]} items
   * @param {string} reviewedAt - ISO 8601
   * @param {string|null} [reviewerNote]
   * @returns {Promise<number>} 登録した件数
   */
  async replaceApproved(channelCode, streamIndex, items, reviewedAt, reviewerNote = null) {
    const { db } = this.client;
    await db.batch([
      db.prepare(
        `DELETE FROM community_timestamps
         WHERE channel_code = ? AND stream_index = ? AND status = 'approved'`,
      ).bind(channelCode, streamIndex),
      ...items.map((item) => db.prepare(
        `INSERT INTO community_timestamps
           (channel_code, stream_index, song_index, time_seconds, status, reviewed_at, reviewer_note)
         VALUES (?, ?, ?, ?, 'approved', ?, ?)`,
      ).bind(channelCode, streamIndex, item.songIndex, item.timeSeconds, reviewedAt, reviewerNote)),
    ]);
    return items.length;
  }

  /**
   * 枠番号の変更に合わせて、枠の時刻を新しい番号へ移す。
   * 却下済みの履歴も同じ枠のものなので一緒に動かす。
   *
   * @param {string} channelCode
   * @param {number} fromIndex
   * @param {number} toIndex
   * @returns {Promise<void>}
   */
  async moveStreamIndex(channelCode, fromIndex, toIndex) {
    await this.client.run(
      `UPDATE community_timestamps SET stream_index = ? WHERE channel_code = ? AND stream_index = ?`,
      toIndex,
      channelCode,
      fromIndex,
    );
  }

  /**
   * セトリの編集に合わせて、枠の時刻を新しい曲順へ移す。
   *
   * 承認済みと承認待ちが対象。曲が消えた時刻は削除せず rejected にして残す
   * （誤ってセトリから消したときに、元の時刻を調べられるようにするため）。
   * 途中で失敗して一部だけ動くことがないよう、batch でまとめて実行する。
   *
   * @param {string} channelCode
   * @param {number} streamIndex
   * @param {Array<number|null>} mapping - 旧 songIndex ごとの新 songIndex。null は曲が消えた
   * @param {string} reviewedAt - ISO 8601
   * @returns {Promise<{ moved: number, detached: number }>}
   */
  async moveSongIndexes(channelCode, streamIndex, mapping, reviewedAt) {
    const rows = await this.client.query(
      `SELECT id, song_index FROM community_timestamps
       WHERE channel_code = ? AND stream_index = ? AND status IN ('approved', 'pending')`,
      channelCode,
      streamIndex,
    );

    const stmts = [];
    let moved = 0;
    let detached = 0;
    for (const row of rows) {
      const from = Number(row.song_index);
      // 旧セトリの曲数を超える時刻は、どの曲のものか分からないので触らない
      if (from >= mapping.length) continue;
      const to = mapping[from];
      if (to === from) continue;
      if (to == null) {
        detached += 1;
        stmts.push(this.client.db.prepare(
          `UPDATE community_timestamps
           SET status = 'rejected', reviewed_at = ?, reviewer_note = ?
           WHERE id = ?`,
        ).bind(reviewedAt, `セトリ編集で${from + 1}曲目が無くなったため`, row.id));
      } else {
        moved += 1;
        stmts.push(this.client.db.prepare(
          `UPDATE community_timestamps SET song_index = ? WHERE id = ?`,
        ).bind(to, row.id));
      }
    }
    if (stmts.length) await this.client.db.batch(stmts);
    return { moved, detached };
  }

  /**
   * 投稿一覧を取得する（管理者用）。
   *
   * @param {object} [opts]
   * @param {string|null} [opts.status] - フィルタするステータス (null = 全件)
   * @param {number} [opts.limit]
   * @param {number} [opts.offset]
   * @returns {Promise<TimestampSubmission[]>}
   */
  async list({ status = null, limit = 50, offset = 0 } = {}) {
    let sql;
    let params;
    if (status) {
      sql = `SELECT * FROM community_timestamps
             WHERE status = ?
             ORDER BY created_at DESC LIMIT ? OFFSET ?`;
      params = [status, limit, offset];
    } else {
      sql = `SELECT * FROM community_timestamps
             ORDER BY created_at DESC LIMIT ? OFFSET ?`;
      params = [limit, offset];
    }
    const rows = await this.client.query(sql, ...params);
    return rows.map(toEntity);
  }

  /**
   * 投稿件数を取得する（管理者用）。
   *
   * @param {string|null} [status]
   * @returns {Promise<number>}
   */
  async count(status = null) {
    const sql = status
      ? `SELECT COUNT(*) AS n FROM community_timestamps WHERE status = ?`
      : `SELECT COUNT(*) AS n FROM community_timestamps`;
    const row = status
      ? await this.client.queryFirst(sql, status)
      : await this.client.queryFirst(sql);
    return Number(row?.n ?? 0);
  }

  /**
   * 新しいタイムスタンプ投稿を登録する。
   *
   * @param {object} props
   * @param {string} props.channelCode
   * @param {number} props.streamIndex
   * @param {number} props.songIndex
   * @param {number} props.timeSeconds
   * @param {string|null} [props.submitterNote]
   * @returns {Promise<TimestampSubmission>}
   */
  async insert({ channelCode, streamIndex, songIndex, timeSeconds, submitterNote = null }) {
    const row = await this.client.queryFirst(
      `INSERT INTO community_timestamps
         (channel_code, stream_index, song_index, time_seconds, submitter_note)
       VALUES (?, ?, ?, ?, ?)
       RETURNING *`,
      channelCode,
      streamIndex,
      songIndex,
      timeSeconds,
      submitterNote,
    );
    return toEntity(row);
  }

  /**
   * 投稿のステータスを更新する（承認 / 却下）。
   *
   * @param {number} id
   * @param {object} props
   * @param {string} props.status
   * @param {string|null} [props.reviewerNote]
   * @param {string} props.reviewedAt - ISO 8601
   * @returns {Promise<TimestampSubmission|null>}
   */
  async updateStatus(id, { status, reviewerNote = null, reviewedAt }) {
    const row = await this.client.queryFirst(
      `UPDATE community_timestamps
       SET status = ?, reviewer_note = ?, reviewed_at = ?
       WHERE id = ?
       RETURNING *`,
      status,
      reviewerNote,
      reviewedAt,
      id,
    );
    return row ? toEntity(row) : null;
  }

  /**
   * 投稿を削除する。
   *
   * @param {number} id
   * @returns {Promise<void>}
   */
  async delete(id) {
    await this.client.run(
      `DELETE FROM community_timestamps WHERE id = ?`,
      id,
    );
  }
}

/**
 * @param {Record<string, unknown>} row
 * @returns {TimestampSubmission}
 */
function toEntity(row) {
  return new TimestampSubmission({
    id:            row.id,
    channelCode:   row.channel_code,
    streamIndex:   row.stream_index,
    songIndex:     row.song_index,
    timeSeconds:   row.time_seconds,
    status:        row.status,
    submitterNote: row.submitter_note ?? null,
    createdAt:     row.created_at,
    reviewedAt:    row.reviewed_at ?? null,
    reviewerNote:  row.reviewer_note ?? null,
  });
}
