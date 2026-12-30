// セトリ編集の曲検索のテスト。表記ゆれを吸収して見つかることと、並び順を確かめる。
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildSongCatalog, extendSongCatalog, isKnownSong, searchSongCatalog, searchText } from '../../docs/js/admin/song-picker.js';

const catalog = buildSongCatalog([
  { title: 'カブトムシ', artist: 'aiko', count: 30 },
  { title: 'プロポーズ', artist: 'なとり', count: 25 },
  { title: 'プロポーズ', artist: '内緒のピアス', count: 3 },
  { title: 'グリズリーに襲われたら♡', artist: '神宿', count: 8 },
  { title: 'START:DASH!!', artist: "μ's", count: 4 },
  { title: '花火', artist: 'aiko', count: 12 },
  { title: '打上花火', artist: 'DAOKO×米津玄師', count: 20 },
  { title: 'カブトムシ', artist: 'aiko', count: 5 },
]);
const titles = (q, n) => searchSongCatalog(catalog, q, n).map((s) => `${s.title}/${s.artist}`);

describe('searchSongCatalog', () => {
  it('ひらがな・全角英字・記号の違いを無視する', () => {
    assert.deepEqual(titles('かぶとむし'), ['カブトムシ/aiko']);
    assert.deepEqual(titles('ｓｔａｒｔｄａｓｈ'), ["START:DASH!!/μ's"]);
    assert.deepEqual(titles('グリズリーに襲われたら'), ['グリズリーに襲われたら♡/神宿']);
  });
  it('曲名とアーティスト名を並べて絞り込める', () => {
    assert.deepEqual(titles('プロポーズ なとり'), ['プロポーズ/なとり']);
    assert.deepEqual(titles('プロポーズ / 内緒'), ['プロポーズ/内緒のピアス']);
  });
  it('曲名の一致を優先し、同順なら歌唱回数の多い順', () => {
    assert.deepEqual(titles('花火'), ['花火/aiko', '打上花火/DAOKO×米津玄師']);
    assert.deepEqual(titles('プロポーズ'), ['プロポーズ/なとり', 'プロポーズ/内緒のピアス']);
  });
  it('アーティスト名だけでも探せ、件数を絞れる', () => {
    assert.deepEqual(titles('aiko'), ['カブトムシ/aiko', '花火/aiko']);
    assert.equal(titles('aiko', 1).length, 1);
  });
  it('空や記号だけなら何も出さない', () => {
    assert.deepEqual(titles(''), []);
    assert.deepEqual(titles(' /! '), []);
  });
});

describe('目録', () => {
  it('同じ曲はまとめて歌唱回数を足す', () => {
    assert.equal(searchSongCatalog(catalog, 'カブトムシ')[0].count, 35);
  });
  it('登録済みかを判定し、表記ゆれは別の曲とみなす', () => {
    assert.ok(isKnownSong(catalog, ' カブトムシ ', 'AIKO'));
    assert.ok(!isKnownSong(catalog, 'かぶとむし', 'aiko'));
    assert.ok(!isKnownSong(catalog, 'プロポーズ', ''));
  });
  it('公開データに無い曲を後から足せる', () => {
    const more = extendSongCatalog(catalog, [{ title: '新曲', artist: '夢川かなう' }, { title: '花火', artist: 'aiko' }]);
    assert.ok(isKnownSong(more, '新曲', '夢川かなう'));
    assert.equal(more.items.length, catalog.items.length + 1);
    assert.equal(extendSongCatalog(catalog, [{ title: '花火', artist: 'aiko' }]), catalog);
  });
  it('空でも落ちない', () => {
    assert.deepEqual(searchSongCatalog(buildSongCatalog(null), 'x'), []);
    assert.equal(searchText(null), '');
  });
});
