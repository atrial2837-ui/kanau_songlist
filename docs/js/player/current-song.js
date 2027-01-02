// 再生位置から「いま歌っている曲」を求める純粋関数。

/**
 * 曲ごとの開始時刻を並べる。画面の時刻ボタンと同じ優先順
 * （承認済み → 静的データに入っている時刻 → 自分用メモ）で選ぶ。
 *
 * @param {{ t?: number|null }[]} songs
 * @param {Record<number, { timeSeconds: number }[]>} communityTs
 * @param {Record<number, number>} memo
 * @returns {(number|null)[]}
 */
export function songStartTimes(songs, communityTs, memo) {
  return songs.map((song, i) => communityTs[i]?.[0]?.timeSeconds ?? song.t ?? memo[i] ?? null);
}

/**
 * 再生位置の時点で、いちばん最近始まった曲の index を返す。まだ始まっていなければ -1。
 *
 * お試しで歌った曲をセトリの最後にまとめている枠があり、並び順と時刻の順は一致しない。
 * そのため「並びで最後の曲」ではなく「開始時刻が最も遅い曲」を選ぶ。
 *
 * @param {(number|null)[]} times
 * @param {number} seconds
 * @returns {number}
 */
export function currentSongIndex(times, seconds) {
  let found = -1;
  times.forEach((time, i) => {
    if (time == null || time > seconds) return;
    if (found < 0 || time >= /** @type {number} */ (times[found])) found = i;
  });
  return found;
}
