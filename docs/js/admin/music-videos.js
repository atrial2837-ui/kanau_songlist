/**
 * 音楽動画 (music.json) 管理パネル。
 */
import { $, escapeHtml } from '../utils.js';
import {
  defaultMusicVideoId,
  filterMusicVideos,
  nextAvailableId,
  validateMusicVideo,
} from './music-video-form.js';

/* ─── 音楽動画管理 ───────────────────────────────────────────────────────── */

let _mvVideos = [];

function _youtubeThumb(url) {
  try {
    const id = new URL(url).searchParams.get('v') || new URL(url).pathname.split('/').pop();
    return id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : '';
  } catch (_) { return ''; }
}

const MV_TYPE_LABEL = { original: 'オリ曲', office: 'Re:AcT', character: 'キャラ', cover: 'カバー' };

/**
 * 一覧を1行ずつのコンパクトな表示にする。
 *
 * 48件を80pxサムネ付きの表で出すとパネルが縦に伸びて、
 * 上の入力欄に戻るだけでも延々スクロールすることになっていた。
 * 既定はサムネ無しの1行表示にして、高さも頭打ちにする。
 */
function _renderMvList() {
  const wrap = $('#mv-list-wrap');
  const badge = $('#mv-count');
  if (!wrap) return;
  if (badge) badge.textContent = _mvVideos.length;

  if (!_mvVideos.length) {
    wrap.innerHTML = '<p class="admin-note">動画が登録されていません</p>';
    return;
  }

  const showThumbs = !!$('#mv-show-thumbs')?.checked;
  const shown = filterMusicVideos(_mvVideos, {
    query: $('#mv-search')?.value || '',
    type: $('#mv-filter-type')?.value || '',
  });

  if (!shown.length) {
    wrap.innerHTML = `<p class="admin-note">条件に合う動画がありません（全${_mvVideos.length}件）。</p>`;
    return;
  }

  wrap.innerHTML = `
    <ul class="mv-list${showThumbs ? ' has-thumbs' : ''}">
      ${shown.map((v) => {
        const i = _mvVideos.indexOf(v);
        const extra = v.type === 'cover' ? v.originalArtist : v.type === 'character' ? v.character : '';
        return `
        <li class="mv-row">
          ${showThumbs && v.url ? `<img class="mv-thumb" src="${_youtubeThumb(v.url)}" width="64" height="36" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
          <span class="mv-type" data-mv-type="${escapeHtml(v.type || '')}">${escapeHtml(MV_TYPE_LABEL[v.type] || v.type || '—')}</span>
          <span class="mv-title" title="${escapeHtml(v.id || '')}">${escapeHtml(v.title || '—')}${extra ? ` <small>／ ${escapeHtml(extra)}</small>` : ''}</span>
          <span class="mv-date">${escapeHtml(v.publishedAt || '')}</span>
          <button class="btn ghost mv-del" data-mv-del="${i}" type="button">削除</button>
        </li>`;
      }).join('')}
    </ul>
    <p class="admin-note">${shown.length === _mvVideos.length ? `${_mvVideos.length}件` : `${shown.length} / ${_mvVideos.length}件を表示中`}</p>`;

  wrap.querySelectorAll('[data-mv-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.mvDel);
      if (!confirm(`「${_mvVideos[idx]?.title}」を削除しますか？`)) return;
      _mvVideos.splice(idx, 1);
      _saveMvData();
    });
  });
}

function _saveMvData() {
  // サーバーサイドAPIなし: JSONをダウンロードしてリポジトリにコミットする
  const json = JSON.stringify({ videos: _mvVideos }, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = 'music.json'; a.click();
  URL.revokeObjectURL(url);
  const status = $('#mv-status');
  if (status) status.textContent = 'music.json をダウンロードしました。docs/data/ に上書きしてコミットしてください。';
  _renderMvList();
}

/** 入力欄の現在値を1件ぶんの形にまとめる */
function _mvFormEntry() {
  const type = $('#mv-type')?.value || 'original';
  return {
    url: $('#mv-url')?.value.trim() || '',
    title: $('#mv-title')?.value.trim() || '',
    type,
    originalArtist: $('#mv-artist')?.value.trim() || null,
    character: $('#mv-character')?.value.trim() || null,
    publishedAt: $('#mv-date')?.value || null,
    id: $('#mv-id')?.value.trim() || '',
  };
}

function _mvClearIssues() {
  const box = $('#mv-issues');
  if (!box) return;
  box.hidden = true;
  box.innerHTML = '';
}

/**
 * 検査結果を出す。errors は直さないと進めない。
 * warnings は中身を見せたうえで「このまま追加」で押し切れるようにする。
 */
function _mvShowIssues({ errors, warnings }, onForce) {
  const box = $('#mv-issues');
  if (!box) return;
  box.hidden = false;
  box.innerHTML = `
    <div class="mv-issue-box${errors.length ? ' is-error' : ' is-warn'}">
      <ul>
        ${errors.map((m) => `<li class="is-error">${escapeHtml(m)}</li>`).join('')}
        ${warnings.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}
      </ul>
      ${errors.length ? '' : '<div class="admin-actions"><button class="btn primary" id="mv-force-add" type="button">このまま追加する</button><button class="btn ghost" id="mv-cancel-add" type="button">やめる</button></div>'}
    </div>`;
  if (!errors.length) {
    $('#mv-force-add')?.addEventListener('click', () => { _mvClearIssues(); onForce(); });
    $('#mv-cancel-add')?.addEventListener('click', _mvClearIssues);
  }
}

function _mvAppend(entry) {
  const id = nextAvailableId(entry.id || defaultMusicVideoId(entry.url), _mvVideos);
  _mvVideos.push({
    id,
    title: entry.title,
    type: entry.type,
    ...(entry.type === 'cover' ? { originalArtist: entry.originalArtist } : {}),
    ...(entry.type === 'character' ? { character: entry.character } : {}),
    url: entry.url,
    publishedAt: entry.publishedAt,
  });

  ['mv-url', 'mv-title', 'mv-artist', 'mv-character', 'mv-date', 'mv-id'].forEach((field) => {
    const el = $(`#${field}`);
    if (el) el.value = '';
  });

  _renderMvList();
  const status = $('#mv-status');
  if (status) {
    const renamed = entry.id && entry.id !== id ? `（IDは "${id}" に振り直しました）` : '';
    status.textContent = `「${entry.title}」を追加しました${renamed}。準備ができたら「music.json をダウンロード」してください。`;
  }
}

export function initMusicVideos() {
  const addBtn = $('#mv-add-btn');
  if (!addBtn) return;

  // music.json を読み込む
  fetch('/data/music.json')
    .then(r => r.json())
    .then(j => { _mvVideos = j.videos || []; _renderMvList(); })
    .catch(() => { _mvVideos = []; _renderMvList(); });

  $('#mv-download-btn')?.addEventListener('click', _saveMvData);

  $('#mv-search')?.addEventListener('input', _renderMvList);
  $('#mv-filter-type')?.addEventListener('change', _renderMvList);
  $('#mv-show-thumbs')?.addEventListener('change', _renderMvList);

  addBtn.addEventListener('click', () => {
    _mvClearIssues();
    const entry = _mvFormEntry();
    const result = validateMusicVideo(entry, _mvVideos);
    const status = $('#mv-status');

    if (result.errors.length || result.warnings.length) {
      if (status) status.textContent = '';
      _mvShowIssues(result, () => _mvAppend(entry));
      return;
    }
    _mvAppend(entry);
  });
}

