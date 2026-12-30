/**
 * @module admin/song-picker
 * @description セトリ編集で、登録済みの曲をキーワードから探して選ぶための純粋関数群。
 *
 * 曲名とアーティスト名を手で打つと「ルーマー / Rumor」「♡ / ハート」のような
 * 表記ゆれで別の曲として登録されてしまう。登録済みの表記をそのまま選べるようにする。
 *
 * 副作用禁止: DOM / fetch を触らない（テスト可能に保つ）。
 */

/**
 * @typedef {object} SongCandidate
 * @property {string} title
 * @property {string} artist
 * @property {number} count - 歌唱回数（並び順に使う）
 */

/**
 * 検索用にそろえる。全角半角・大文字小文字・ひらがなカタカナ・記号・空白の違いを無視する。
 * @param {unknown} value
 * @returns {string}
 */
export function searchText(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[^\p{L}\p{N}]/gu, '');
}

/** 同じ曲かどうかの鍵。保存時の song_key と同じ規則（大文字小文字・全角半角・空白の数を無視） */
const identity = (title, artist) => [title, artist === '(不明)' ? '' : artist]
  .map((v) => String(v ?? '').normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase())
  .join('\u001f');

/**
 * 曲の一覧から検索用の目録を作る。同じ曲は1件にまとめ、歌唱回数を足す。
 * @param {{title?:string, artist?:string|null, count?:number}[]} songs
 */
export function buildSongCatalog(songs) {
  const byId = new Map();
  for (const song of songs || []) {
    const title = String(song?.title ?? '').trim();
    if (!title) continue;
    const artist = String(song.artist ?? '').trim();
    const id = identity(title, artist);
    const hit = byId.get(id);
    if (hit) { hit.count += Number(song.count) || 0; continue; }
    byId.set(id, {
      title, artist, count: Number(song.count) || 0,
      titleText: searchText(title), artistText: searchText(artist),
    });
  }
  return { items: [...byId.values()], ids: new Set(byId.keys()) };
}

/** 目録に曲を足す（検索APIで見つかった、まだ公開データに無い曲を取り込む） */
export function extendSongCatalog(catalog, songs) {
  const fresh = (songs || []).filter((s) => s?.title && !isKnownSong(catalog, s.title, s.artist));
  return fresh.length ? buildSongCatalog([...catalog.items, ...fresh]) : catalog;
}

/**
 * キーワードで曲を探す。空白や「/」で区切った語をすべて含む曲を返す。
 * 並びは 曲名が一致 → 曲名の先頭 → 曲名の途中 → アーティスト名。同順なら歌唱回数の多い順。
 *
 * @param {ReturnType<typeof buildSongCatalog>} catalog
 * @param {string} query
 * @param {number} [limit]
 * @returns {SongCandidate[]}
 */
export function searchSongCatalog(catalog, query, limit = 12) {
  const words = String(query ?? '').split(/[\s\u3000/／]+/).map(searchText).filter(Boolean);
  if (!words.length) return [];
  const whole = words.join('');

  const rank = (s) => {
    if (s.titleText === whole || s.titleText === words[0]) return 0;
    if (s.titleText.startsWith(words[0])) return 1;
    if (s.titleText.includes(words[0])) return 2;
    return 3;
  };
  return catalog.items
    .filter((s) => s.titleText.includes(whole)
      || words.every((w) => s.titleText.includes(w) || s.artistText.includes(w)))
    .map((s) => ({ s, r: rank(s) }))
    .sort((a, b) => a.r - b.r || b.s.count - a.s.count || a.s.title.localeCompare(b.s.title, 'ja'))
    .slice(0, limit)
    .map(({ s }) => ({ title: s.title, artist: s.artist, count: s.count }));
}

/**
 * 登録済みの曲と同じ表記か。違えば保存時に新しい曲として登録される。
 */
export function isKnownSong(catalog, title, artist) {
  return catalog.ids.has(identity(title, artist));
}
