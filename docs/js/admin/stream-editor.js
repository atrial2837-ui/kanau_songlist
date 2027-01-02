/**
 * 歌枠・セトリ編集パネル。
 */
import { $, escapeHtml } from '../utils.js';
import { CHANNELS, DEFAULT_CHANNEL } from '../config.js';
import { GENRE_LIST } from '../domain-compat.js';
import {
  parseSetlistText,
  serializeSetlistRows,
  moveSetlistRow,
  removeSetlistRow,
  insertSetlistRow,
  updateSetlistRow,
} from './setlist-rows.js';
import {
  buildSongCatalog,
  extendSongCatalog,
  isKnownSong,
  searchSongCatalog,
} from './song-picker.js';
import { streamOptionLabel } from './timestamp-marker.js';
import { adminApi } from './admin-api.js';

/** セトリ保存で時刻がどう動いたかの説明。動いていなければ空文字。 */
function timestampNote(result) {
  const notes = [];
  if (result?.moved) notes.push(`時刻${result.moved}件を曲に合わせて移しました。`);
  if (result?.detached) notes.push(`消した曲の時刻${result.detached}件を外しました。`);
  return notes.join('');
}

/* ─── 歌枠・セトリ編集 ────────────────────────────────────────────────────── */

let _editStreamId = null;
/** @type {import('./admin/setlist-rows.js').SetlistRow[]} */
let _setlistRows = [];
/** ドラッグ中の行位置。ドラッグしていないときは null。 */
let _dragFrom = null;

const SETLIST_FIELDS = ['title', 'artist', 'displayKey', 'genre'];

/* ── 登録済みの曲を探して選ぶ ── */

/** 登録済みの曲の目録。公開データで作り、検索APIで見つかった曲を足していく */
let _songCatalog = buildSongCatalog([]);
/** @type {{ input: HTMLInputElement, index: number, items: object[], active: number }|null} 開いている候補 */
let _songPick = null;
let _songSearchTimer = 0;

const _isNewSong = (row) => !!row.title.trim() && _songCatalog.items.length > 0
  && !isKnownSong(_songCatalog, row.title, row.artist);

/** 登録済みの曲と表記が一致しない行に「新規」を出す（入力中は再描画せず印だけ更新する） */
function _refreshNewSongMarks() {
  document.querySelectorAll('[data-setlist-new]').forEach((el) => {
    const row = _setlistRows[Number(el.dataset.setlistNew)];
    el.hidden = !row || !_isNewSong(row);
  });
}

function _closeSongPicker() {
  clearTimeout(_songSearchTimer);
  _songPick?.input.setAttribute('aria-expanded', 'false');
  _songPick?.input.removeAttribute('aria-activedescendant');
  _songPick = null;
  $('#song-picker')?.remove();
}

function _renderSongPicker(input) {
  const items = searchSongCatalog(_songCatalog, input.value);
  if (!items.length) { _closeSongPicker(); return; }

  let box = $('#song-picker');
  if (!box) {
    box = document.createElement('ul');
    box.id = 'song-picker';
    box.className = 'song-picker';
    box.setAttribute('role', 'listbox');
    box.setAttribute('aria-label', '登録済みの曲');
    document.body.append(box); // 表は横スクロールの枠内にあり、中に置くと切れる
    // 選ぶ前に入力欄のフォーカスが外れて閉じるのを防ぐ
    box.addEventListener('mousedown', (event) => event.preventDefault());
    box.addEventListener('click', (event) => {
      const option = event.target.closest('[data-pick]');
      if (option) _pickSong(Number(option.dataset.pick));
    });
  }
  _songPick = { input, index: Number(input.dataset.setlistIndex), items, active: -1 };
  box.innerHTML = items.map((song, i) => `
    <li role="option" id="song-pick-${i}" data-pick="${i}" aria-selected="false">
      <span class="song-picker-title">${escapeHtml(song.title)}</span>
      <span class="song-picker-artist">${escapeHtml(song.artist || '（アーティスト未登録）')}</span>
      <span class="song-picker-count">${song.count}回</span>
    </li>`).join('');
  input.setAttribute('aria-expanded', 'true');
  _placeSongPicker();
}

function _placeSongPicker() {
  const box = $('#song-picker');
  if (!box || !_songPick) return;
  const rect = _songPick.input.getBoundingClientRect();
  const width = Math.min(Math.max(rect.width, 340), window.innerWidth - 16);
  box.style.width = `${width}px`;
  box.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))}px`;
  // 下に入りきらなければ上に出す
  const below = window.innerHeight - rect.bottom >= Math.min(box.offsetHeight, 200) + 8;
  box.style.top = `${below ? rect.bottom + 4 : Math.max(8, rect.top - box.offsetHeight - 4)}px`;
}

function _moveSongPick(step) {
  const n = _songPick.items.length;
  _songPick.active = (_songPick.active + step + (_songPick.active < 0 && step < 0 ? 1 : 0) + n) % n;
  $('#song-picker').querySelectorAll('[data-pick]').forEach((el, i) => {
    el.setAttribute('aria-selected', String(i === _songPick.active));
    if (i === _songPick.active) el.scrollIntoView({ block: 'nearest' });
  });
  _songPick.input.setAttribute('aria-activedescendant', `song-pick-${_songPick.active}`);
}

/** 選んだ曲の表記で曲名とアーティストを埋める。キーとジャンルは曲に登録済みの値が使われるので空にする */
function _pickSong(i) {
  const song = _songPick?.items[i];
  if (!song) return;
  const { index } = _songPick;
  _closeSongPicker();
  const rows = _setlistRows.slice();
  rows[index] = { ...rows[index], title: song.title, artist: song.artist, displayKey: '', genre: '' };
  _setSetlistRows(rows, `[data-setlist-field="title"][data-setlist-index="${index}"]`);
}

/** 入力に合わせて候補を出す。手元の目録ですぐ出し、少し待ってから D1 の最新も調べて足す */
function _onSongQuery(input) {
  _renderSongPicker(input);
  clearTimeout(_songSearchTimer);
  const query = input.value.trim();
  if (query.length < 2) return;
  _songSearchTimer = setTimeout(async () => {
    try {
      const data = await adminApi(`songs/search?q=${encodeURIComponent(query)}`);
      const next = extendSongCatalog(_songCatalog, data.songs || data.rows || []);
      if (next === _songCatalog) return;
      _songCatalog = next;
      _refreshNewSongMarks();
      if (document.activeElement === input && input.value.trim() === query) _renderSongPicker(input);
    } catch (_) { /* 目録の候補だけで続ける */ }
  }, 300);
}

function _initSongPicker(wrap) {
  const target = (event) => event.target.closest?.('[data-setlist-field="title"], [data-setlist-field="artist"]');
  wrap.addEventListener('input', (event) => {
    const input = target(event);
    if (input) _onSongQuery(input);
    _refreshNewSongMarks();
  });
  wrap.addEventListener('focusout', (event) => { if (target(event)) _closeSongPicker(); });
  wrap.addEventListener('keydown', (event) => {
    const input = target(event);
    if (!input || event.isComposing) return; // 変換確定の Enter で選ばない
    if (event.key === 'ArrowDown' && !_songPick) { event.preventDefault(); _onSongQuery(input); return; }
    if (!_songPick) return;
    if (event.key === 'ArrowDown') { event.preventDefault(); _moveSongPick(1); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); _moveSongPick(-1); }
    else if (event.key === 'Enter') { event.preventDefault(); _pickSong(Math.max(0, _songPick.active)); }
    else if (event.key === 'Escape') { event.preventDefault(); _closeSongPicker(); }
  });
  window.addEventListener('scroll', _placeSongPicker, { passive: true, capture: true });
  window.addEventListener('resize', _placeSongPicker);
}

const SONG_PICKER_ATTRS = 'autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="song-picker"';

function _setlistRowHtml(row, i, total) {
  const cell = (field, placeholder, extra = '') => `
    <td><input data-setlist-field="${field}" data-setlist-index="${i}"
      value="${escapeHtml(row[field] || '')}" placeholder="${placeholder}" ${extra}></td>`;
  return `
    <tr data-setlist-row="${i}" draggable="true">
      <td class="setlist-handle" title="ドラッグで並び替え" aria-hidden="true">⠿</td>
      <td class="setlist-pos">${i + 1}<span class="setlist-new" data-setlist-new="${i}" ${_isNewSong(row) ? '' : 'hidden'}
        title="登録済みの曲と一致しないため、保存すると新しい曲として登録されます">新規</span></td>
      ${cell('title', '曲名・歌手で検索', SONG_PICKER_ATTRS)}
      ${cell('artist', 'アーティスト', SONG_PICKER_ATTRS)}
      ${cell('displayKey', '±0 / 原キー')}
      ${cell('genre', 'ジャンル', 'list="setlist-genre-list"')}
      <td class="setlist-ops">
        <button class="btn ghost" type="button" data-setlist-move="up" data-setlist-index="${i}"
          ${i === 0 ? 'disabled' : ''} aria-label="${i + 1}曲目を上へ">↑</button>
        <button class="btn ghost" type="button" data-setlist-move="down" data-setlist-index="${i}"
          ${i === total - 1 ? 'disabled' : ''} aria-label="${i + 1}曲目を下へ">↓</button>
        <button class="btn ghost" type="button" data-setlist-insert="${i}"
          aria-label="${i + 1}曲目の下に追加" title="この下に追加">＋</button>
        <button class="btn ghost setlist-remove" type="button" data-setlist-remove="${i}"
          aria-label="${i + 1}曲目を削除" title="削除">✕</button>
      </td>
    </tr>`;
}

/**
 * セトリ行を描画する。
 * @param {string} [focus] - 描画後にフォーカスを戻す要素のセレクタ（連続クリック用）。
 */
function _renderSetlistRows(focus) {
  const wrap = $('#setlist-rows-wrap');
  if (!wrap) return;

  if (!_setlistRows.length) {
    wrap.innerHTML = '<p class="admin-note">曲がありません。「＋ 曲を追加」かテキスト一括編集から追加してください。</p>';
  } else {
    wrap.innerHTML = `
      <div class="admin-table-wrap">
        <table class="admin-table setlist-table">
          <thead>
            <tr><th></th><th>#</th><th>曲名</th><th>アーティスト</th><th>キー</th><th>ジャンル</th><th>操作</th></tr>
          </thead>
          <tbody>${_setlistRows.map((row, i) => _setlistRowHtml(row, i, _setlistRows.length)).join('')}</tbody>
        </table>
      </div>
      <datalist id="setlist-genre-list">
        ${GENRE_LIST.map((g) => `<option value="${escapeHtml(g)}"></option>`).join('')}
      </datalist>`;
  }

  const count = $('#setlist-count');
  if (count) count.textContent = `曲リスト — ${_setlistRows.length}曲`;
  if (focus) /** @type {HTMLElement|null} */ (wrap.querySelector(focus))?.focus();
}

/** 行配列を差し替えて描画する。 */
function _setSetlistRows(rows, focus) {
  _setlistRows = rows;
  _renderSetlistRows(focus);
  const status = $('#setlist-status');
  if (status) status.textContent = '未保存の変更があります。「セトリを保存」で確定します。';
}

function _initSetlistRowEvents() {
  const wrap = $('#setlist-rows-wrap');
  if (!wrap) return;

  // 候補より先に state を更新したいので、曲検索のリスナーは最後に足す（この関数の末尾）
  // 入力は state だけ更新する（再描画するとフォーカスが飛ぶため）
  wrap.addEventListener('input', (event) => {
    const input = event.target.closest('[data-setlist-field]');
    if (!input) return;
    const field = input.dataset.setlistField;
    if (!SETLIST_FIELDS.includes(field)) return;
    _setlistRows = updateSetlistRow(_setlistRows, Number(input.dataset.setlistIndex), field, input.value);
    const status = $('#setlist-status');
    if (status) status.textContent = '未保存の変更があります。「セトリを保存」で確定します。';
  });

  wrap.addEventListener('click', (event) => {
    const move = event.target.closest('[data-setlist-move]');
    if (move) {
      const from = Number(move.dataset.setlistIndex);
      const to = move.dataset.setlistMove === 'up' ? from - 1 : from + 1;
      // 押したボタンを追いかけてフォーカスし、連続で押せるようにする
      _setSetlistRows(moveSetlistRow(_setlistRows, from, to),
        `[data-setlist-move="${move.dataset.setlistMove}"][data-setlist-index="${to}"]`);
      return;
    }
    const insert = event.target.closest('[data-setlist-insert]');
    if (insert) {
      const at = Number(insert.dataset.setlistInsert) + 1;
      _setSetlistRows(insertSetlistRow(_setlistRows, at),
        `[data-setlist-field="title"][data-setlist-index="${at}"]`);
      return;
    }
    const remove = event.target.closest('[data-setlist-remove]');
    if (remove) {
      const i = Number(remove.dataset.setlistRemove);
      const label = _setlistRows[i]?.title || `${i + 1}曲目`;
      if (!confirm(`「${label}」をセトリから外します。よろしいですか？`)) return;
      _setSetlistRows(removeSetlistRow(_setlistRows, i));
    }
  });

  // ドラッグ&ドロップでの並び替え（↑↓ でも同じことができる）
  wrap.addEventListener('dragstart', (event) => {
    const tr = event.target.closest('[data-setlist-row]');
    if (!tr) return;
    _dragFrom = Number(tr.dataset.setlistRow);
    event.dataTransfer.effectAllowed = 'move';
    // Firefox はデータをセットしないと dragover が発火しない
    event.dataTransfer.setData('text/plain', String(_dragFrom));
  });
  wrap.addEventListener('dragover', (event) => {
    if (_dragFrom === null) return;
    const tr = event.target.closest('[data-setlist-row]');
    if (!tr) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    tr.classList.add('is-drop-target');
  });
  wrap.addEventListener('dragleave', (event) => {
    event.target.closest('[data-setlist-row]')?.classList.remove('is-drop-target');
  });
  wrap.addEventListener('drop', (event) => {
    const tr = event.target.closest('[data-setlist-row]');
    if (_dragFrom === null || !tr) return;
    event.preventDefault();
    const to = Number(tr.dataset.setlistRow);
    const from = _dragFrom;
    _dragFrom = null;
    if (from !== to) _setSetlistRows(moveSetlistRow(_setlistRows, from, to));
    else tr.classList.remove('is-drop-target');
  });
  wrap.addEventListener('dragend', () => {
    _dragFrom = null;
    wrap.querySelectorAll('.is-drop-target').forEach((el) => el.classList.remove('is-drop-target'));
  });

  _initSongPicker(wrap);
}

/**
 * 歌枠の選択肢を描く。
 * 枠は200件以上あり、表で全件並べるとパネルが縦に伸びて
 * 下の編集フォームまで遠くなるため、打刻ツールと同じプルダウンに揃えている。
 */
function _renderStreamOptions(streams) {
  const select = $('#edit-stream');
  if (!select) return;
  if (!streams.length) {
    select.innerHTML = '<option value="">歌枠がありません</option>';
    return;
  }
  select.innerHTML = streams.map((stream) =>
    `<option value="${stream.id}">${escapeHtml(streamOptionLabel(stream, null))}</option>`
  ).join('');
}

async function _loadStreamForEdit(streamId) {
  $('#stream-edit-status').textContent = '読み込み中…';
  try {
    const data = await adminApi(`streams/${streamId}/songs`);
    const s = data.stream;
    _editStreamId = streamId;

    $('#edit-streamed-on').value = s.streamed_on || '';
    $('#edit-source-index').value = s.source_index != null ? s.source_index : '';
    $('#edit-stream-title').value = s.title || '';
    $('#edit-stream-url').value = s.url || '';
    $('#edit-songs-text').value = data.songsText || '';
    _setlistRows = parseSetlistText(data.songsText || '');
    // すでに D1 にある曲なので、公開データに未反映でも「新規」と出さない
    _songCatalog = extendSongCatalog(_songCatalog, _setlistRows);
    _renderSetlistRows();
    $('#edit-preview-box').innerHTML = '';
    $('#stream-info-status').textContent = '';
    $('#setlist-status').textContent = '';
    $('#stream-edit-heading').textContent = `歌枠情報 — ${s.streamed_on} ${s.title || ''}`;
    $('#stream-edit-form').style.display = '';
    $('#stream-edit-badge').textContent = `編集中: #${streamId}`;
    $('#stream-edit-status').textContent = '';
    $('#stream-edit-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    $('#stream-edit-status').textContent = `エラー: ${err.message || err}`;
  }
}

export function initStreamEdit() {
  const editChannel = $('#edit-channel');
  const channels = Object.values(CHANNELS);
  editChannel.innerHTML = channels.map((ch) =>
    `<option value="${escapeHtml(ch.id)}">${escapeHtml(ch.label)}</option>`
  ).join('');
  editChannel.value = CHANNELS[DEFAULT_CHANNEL] ? DEFAULT_CHANNEL : channels[0]?.id || '';

  $('#load-streams-btn')?.addEventListener('click', async () => {
    $('#stream-edit-status').textContent = '読み込み中…';
    $('#edit-stream').innerHTML = '<option value="">読み込み中…</option>';
    $('#stream-edit-form').style.display = 'none';
    _editStreamId = null;
    $('#stream-edit-badge').textContent = '選択中なし';
    try {
      const data = await adminApi(`streams?channelCode=${encodeURIComponent(editChannel.value)}`);
      const streams = data.streams || [];
      _renderStreamOptions(streams);
      $('#stream-edit-status').textContent = streams.length
        ? `${streams.length}件。編集する枠を選んで「この枠を編集」を押してください。`
        : '歌枠がありません。';
    } catch (err) {
      $('#edit-stream').innerHTML = '<option value="">取得に失敗しました</option>';
      $('#stream-edit-status').textContent = `エラー: ${err.message || err}`;
    }
  });

  $('#edit-open-btn')?.addEventListener('click', () => {
    const id = Number($('#edit-stream')?.value);
    if (!id) { $('#stream-edit-status').textContent = '先に歌枠を読み込んで選択してください。'; return; }
    _loadStreamForEdit(id);
  });

  // チャンネルを変えたら前の一覧は当てにならないので選び直させる
  editChannel.addEventListener('change', () => {
    $('#edit-stream').innerHTML = '<option value="">先に読み込んでください</option>';
    $('#stream-edit-form').style.display = 'none';
    _editStreamId = null;
    $('#stream-edit-badge').textContent = '選択中なし';
    $('#stream-edit-status').textContent = '';
  });

  $('#save-stream-info-btn')?.addEventListener('click', async () => {
    if (!_editStreamId) return;
    if (!confirm('歌枠情報を更新します。よろしいですか？')) return;
    $('#stream-info-status').textContent = '保存中…';
    try {
      await adminApi(`streams/${_editStreamId}`, {
        title: $('#edit-stream-title').value,
        url: $('#edit-stream-url').value,
        streamedOn: $('#edit-streamed-on').value,
        sourceIndex: $('#edit-source-index').value || null,
      });
      $('#stream-info-status').textContent = '歌枠情報を保存しました。必要なら静的データ生成を実行してください。';
    } catch (err) {
      $('#stream-info-status').textContent = `エラー: ${err.message || err}`;
    }
  });

  _initSetlistRowEvents();

  $('#add-setlist-row-btn')?.addEventListener('click', () => {
    _setSetlistRows(insertSetlistRow(_setlistRows),
      `[data-setlist-field="title"][data-setlist-index="${_setlistRows.length}"]`);
  });

  // テキスト一括編集は開いたときに現在の行内容を流し込み、閉じるまで一覧と切り離す
  $('#toggle-setlist-text-btn')?.addEventListener('click', (event) => {
    const box = $('#setlist-text-box');
    const opening = box.hidden;
    if (opening) $('#edit-songs-text').value = serializeSetlistRows(_setlistRows);
    box.hidden = !opening;
    event.currentTarget.setAttribute('aria-expanded', String(opening));
    event.currentTarget.textContent = opening ? 'テキスト編集を閉じる' : 'テキストで一括編集';
  });

  $('#apply-setlist-text-btn')?.addEventListener('click', () => {
    _setSetlistRows(parseSetlistText($('#edit-songs-text').value));
    $('#setlist-status').textContent = `テキストから ${_setlistRows.length}曲を取り込みました。「セトリを保存」で確定します。`;
  });

  $('#preview-edit-stream-btn')?.addEventListener('click', async () => {
    $('#setlist-status').textContent = 'プレビュー中…';
    try {
      const channelCode = $('#edit-channel').value;
      const data = await adminApi('preview-stream', {
        channelCode,
        streamedOn: $('#edit-streamed-on').value,
        title: $('#edit-stream-title').value,
        url: $('#edit-stream-url').value,
        songsText: serializeSetlistRows(_setlistRows),
      });
      $('#edit-preview-box').innerHTML = `
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>#</th><th>曲</th><th>歌手</th><th>キー</th><th>ジャンル</th><th>判定</th></tr></thead>
            <tbody>
              ${data.songs.map((row) => `
                <tr>
                  <td>${row.position}</td>
                  <td>${escapeHtml(row.title)}</td>
                  <td>${escapeHtml(row.artist || '')}</td>
                  <td>${escapeHtml(row.displayKey || '')}</td>
                  <td>${escapeHtml(row.genre || '')}</td>
                  <td>${escapeHtml(row.match)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>`;
      $('#setlist-status').textContent = `${data.songs.length}曲を確認しました。`;
    } catch (err) {
      $('#setlist-status').textContent = `エラー: ${err.message || err}`;
    }
  });

  $('#save-setlist-btn')?.addEventListener('click', async () => {
    if (!_editStreamId) return;
    const songsText = serializeSetlistRows(_setlistRows);
    if (!songsText) {
      $('#setlist-status').textContent = '曲が1件もありません。曲名が空の行は保存されません。';
      return;
    }
    const dropped = _setlistRows.length - songsText.split('\n').length;
    const note = dropped > 0 ? `\n（曲名が空の${dropped}行は除外されます）` : '';
    if (!confirm(`このセトリ ${songsText.split('\n').length}曲に完全に置き換えます。よろしいですか？${note}`)) return;
    $('#setlist-status').textContent = '保存中…';
    try {
      const data = await adminApi(`streams/${_editStreamId}/setlist`, { songsText });
      $('#setlist-status').textContent = `セトリを保存しました: ${data.count}曲。${timestampNote(data.timestamps)}必要なら静的データ生成を実行してください。`;
    } catch (err) {
      $('#setlist-status').textContent = `エラー: ${err.message || err}`;
    }
  });
}


/** 公開データから曲目録を作り直し、「新規」表示を更新する (loadStatus から呼ぶ)。 */
export function updateSongCatalogFromDataset(data) {
  _songCatalog = extendSongCatalog(
    buildSongCatalog(Object.values(data.channels || {}).flatMap((ch) => ch.songs || [])),
    _songCatalog.items,
  );
  _refreshNewSongMarks();
}
