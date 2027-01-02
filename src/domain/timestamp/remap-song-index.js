/**
 * @module domain/timestamp/remap-song-index
 * @description セトリを編集したとき、時刻を曲と一緒に動かすための対応表を作る。
 *
 * 時刻 (community_timestamps) は曲 ID ではなく「何曲目か」で曲と結び付いている。
 * そのためセトリの途中に曲を足す・並べ替える・消すと、時刻が別の曲にずれる。
 * 編集前後の曲の並びを突き合わせ、旧 index → 新 index を返す。
 *
 * @副作用 なし
 */

/**
 * 旧セトリの各曲が、新セトリの何曲目になったかを返す。
 *
 * 1. 同じ曲どうしを結ぶ。同じ曲が複数回ある枠は、出てきた順に結ぶ。
 * 2. 残りは、前後の曲が動いておらず、間の曲数も同じ場合だけ順番に結ぶ。
 *    （曲名の打ち間違いを直したときは曲 ID が変わるが、時刻は引き継ぎたいため）
 *
 * @param {Array<number|string|null>} oldKeys - 旧セトリの曲 ID (0始まりの並び順)
 * @param {Array<number|string|null>} newKeys - 新セトリの曲 ID
 * @returns {Array<number|null>} 旧 index ごとの新 index。無くなった曲は null
 */
export function remapSongIndexes(oldKeys, newKeys) {
  /** @type {Map<number|string, number[]>} */
  const waiting = new Map();
  newKeys.forEach((key, i) => {
    if (key == null) return;
    const list = waiting.get(key);
    if (list) list.push(i);
    else waiting.set(key, [i]);
  });

  /** @type {Array<number|null>} */
  const mapping = oldKeys.map((key) => (key == null ? null : waiting.get(key)?.shift() ?? null));
  const used = new Set(mapping.filter((i) => i != null));

  let start = 0;
  while (start < oldKeys.length) {
    if (mapping[start] != null) {
      start += 1;
      continue;
    }
    let end = start;
    while (end < oldKeys.length && mapping[end] == null) end += 1;

    const before = start === 0 ? -1 : /** @type {number} */ (mapping[start - 1]);
    const after = end === oldKeys.length ? newKeys.length : /** @type {number} */ (mapping[end]);
    const length = end - start;
    const targets = Array.from({ length }, (_, i) => before + 1 + i);
    if (after - before - 1 === length && targets.every((i) => !used.has(i))) {
      targets.forEach((target, i) => {
        mapping[start + i] = target;
        used.add(target);
      });
    }
    start = end;
  }

  return mapping;
}
