import { initTheme } from './theme.js';
import { $, fmtDate, formatNumber, escapeHtml } from './utils.js';
import { loadAll } from './data.js';
import { CHANNELS, DEFAULT_CHANNEL } from './config.js';
import { collectDatasetIssues } from './domain-compat.js';
import {
  issueKey,
  partitionIssues,
  pruneIgnored,
  summarizeIssues,
  toggleIgnored,
} from './admin/issue-review.js';
import { adminApi } from './admin/admin-api.js';
import { initTimestamps } from './admin/timestamps-panel.js';
import { initMusicVideos } from './admin/music-videos.js';
import { initStreamEdit, updateSongCatalogFromDataset } from './admin/stream-editor.js';
import { initTimestampMarker } from './admin/timestamp-marker-ui.js';

initTheme();

const adminToken = $('#admin-token');
if (adminToken) {
  adminToken.value = localStorage.getItem('adminToken') || '';
  adminToken.addEventListener('input', () => localStorage.setItem('adminToken', adminToken.value));
}

function parseDate(value) {
  if (!value) return null;
  const text = String(value).replaceAll('/', '-');
  const m = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!m) return null;
  const date = new Date(+m[1], +m[2] - 1, +m[3]);
  date.setHours(0, 0, 0, 0);
  return date;
}

function setBadge(ok, text) {
  const badge = $('#api-badge');
  badge.textContent = text;
  badge.classList.toggle('accent', ok);
}

function stat(label, value, unit = '') {
  return `
    <div class="stat-card">
      <div class="stat-label">${label}</div>
      <div class="stat-value">${value}<span class="stat-unit">${unit}</span></div>
    </div>
  `;
}

function statusRow(label, value, tone = '') {
  return `<div class="admin-status-row ${tone}"><span>${label}</span><strong>${value}</strong></div>`;
}


function streamFormData() {
  return {
    channelCode: $('#channel').value,
    streamedOn: $('#streamed-on').value,
    sourceIndex: $('#source-index').value,
    title: $('#stream-title').value,
    url: $('#stream-url').value,
    songsText: $('#songs-text').value,
  };
}

function renderPreview(rows) {
  $('#preview-box').innerHTML = `
    <div class="admin-table-wrap">
      <table class="admin-table">
        <thead><tr><th>#</th><th>曲</th><th>歌手</th><th>キー</th><th>ジャンル</th><th>判定</th></tr></thead>
        <tbody>
          ${rows.map((row) => `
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
    </div>
  `;
}

const KEY_PRESETS = ['原キー', '-9', '-8', '-7', '-6', '-5', '-4', '-3', '-2', '-1', '+1', '+2', '+3', '+4', '+5', '+6', '+7', '+8', '+9'];

function renderKeyPicker(displayKey) {
  const keys = String(displayKey || '').split(',').map(k => k.trim()).filter(Boolean);
  const chips = keys.map(k => `
    <span class="key-chip">
      ${escapeHtml(k)}<button type="button" class="key-chip-remove" data-remove-key="${escapeHtml(k)}" aria-label="${escapeHtml(k)}を削除">×</button>
    </span>
  `).join('');
  const menuItems = KEY_PRESETS.map(k => `
    <button type="button" data-add-key="${escapeHtml(k)}" class="${keys.includes(k) ? 'is-selected' : ''}">${escapeHtml(k)}</button>
  `).join('');
  return `
    <div class="key-picker">
      <input type="hidden" data-field="displayKey" value="${escapeHtml(keys.join(','))}">
      ${chips}
      <button type="button" class="key-add-btn" data-key-add-btn>＋ キー</button>
      <div class="key-add-menu">${menuItems}</div>
    </div>
  `;
}

function renderSongMeta(rows) {
  $('#song-meta-box').innerHTML = `
    <div class="admin-table-wrap">
      <table class="admin-table">
        <thead><tr><th>曲</th><th>歌手</th><th>キー</th><th>ジャンル</th><th></th></tr></thead>
        <tbody>
          ${rows.map((row) => `
            <tr data-song-id="${row.id}">
              <td><input class="admin-compact-input" data-field="title" value="${escapeHtml(row.title || '')}"></td>
              <td><input class="admin-compact-input" data-field="artist" value="${escapeHtml(row.artist || '')}"></td>
              <td>${renderKeyPicker(row.display_key || '')}</td>
              <td><input class="admin-compact-input" data-field="genre" value="${escapeHtml(row.genre || '')}"></td>
              <td><button class="btn ghost" type="button" data-save-meta>保存</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

async function saveMetaRow(row) {
  await adminApi('songs/metadata', {
    songId: row.dataset.songId,
    title: row.querySelector('[data-field="title"]').value,
    artist: row.querySelector('[data-field="artist"]').value,
    displayKey: row.querySelector('[data-field="displayKey"]').value,
    genre: row.querySelector('[data-field="genre"]').value,
  });
}

/**
 * 曲メタ編集行のクリック操作 (キーピッカー + 保存) を処理する。
 * 保存した場合は行要素を返し、それ以外は undefined を返す。
 */
async function handleSongMetaClick(event, statusEl) {
  // ── キーピッカー: ＋キーボタン → ドロップダウン開閉 ──────────────────
  const addBtn = event.target.closest('[data-key-add-btn]');
  if (addBtn) {
    const menu = addBtn.nextElementSibling;
    const isOpen = menu.classList.contains('is-open');
    document.querySelectorAll('.key-add-menu').forEach(m => m.classList.remove('is-open'));
    if (!isOpen) {
      const rect = addBtn.getBoundingClientRect();
      menu.style.top = (rect.bottom + 4) + 'px';
      menu.style.left = rect.left + 'px';
      menu.classList.add('is-open');
    }
    return;
  }

  // ── キーピッカー: プリセットキーをトグル ────────────────────────────
  const addKeyBtn = event.target.closest('[data-add-key]');
  if (addKeyBtn) {
    const picker = addKeyBtn.closest('.key-picker');
    const hiddenInput = picker.querySelector('[data-field="displayKey"]');
    const key = addKeyBtn.dataset.addKey;
    let keys = hiddenInput.value.split(',').map(k => k.trim()).filter(Boolean);
    if (keys.includes(key)) {
      keys = keys.filter(k => k !== key);
      addKeyBtn.classList.remove('is-selected');
    } else {
      keys.push(key);
      addKeyBtn.classList.add('is-selected');
    }
    hiddenInput.value = keys.join(',');
    // チップを再描画
    picker.querySelectorAll('.key-chip').forEach(c => c.remove());
    keys.forEach(k => {
      const chip = document.createElement('span');
      chip.className = 'key-chip';
      chip.innerHTML = `${escapeHtml(k)}<button type="button" class="key-chip-remove" data-remove-key="${escapeHtml(k)}" aria-label="${escapeHtml(k)}を削除">×</button>`;
      picker.insertBefore(chip, picker.querySelector('[data-key-add-btn]'));
    });
    return;
  }

  // ── キーピッカー: チップのxで削除 ───────────────────────────────────
  const removeBtn = event.target.closest('[data-remove-key]');
  if (removeBtn) {
    const picker = removeBtn.closest('.key-picker');
    const hiddenInput = picker.querySelector('[data-field="displayKey"]');
    const key = removeBtn.dataset.removeKey;
    let keys = hiddenInput.value.split(',').map(k => k.trim()).filter(Boolean);
    keys = keys.filter(k => k !== key);
    hiddenInput.value = keys.join(',');
    removeBtn.closest('.key-chip').remove();
    // メニューの selected 状態を更新
    picker.querySelectorAll(`[data-add-key="${CSS.escape(key)}"]`).forEach(b => b.classList.remove('is-selected'));
    return;
  }

  // ── 保存ボタン ────────────────────────────────────────────────────────
  const button = event.target.closest('[data-save-meta]');
  if (!button) return;
  const row = button.closest('[data-song-id]');
  statusEl.textContent = '保存中...';
  try {
    await saveMetaRow(row);
    statusEl.textContent = '保存しました。必要なら静的データ生成を開始してください。';
  } catch (error) {
    statusEl.textContent = error.message || String(error);
  }
  return row;
}

/** 未設定曲プルダウン用に読み込んだ曲 (GET /songs/incomplete の結果) */
let _incompleteSongs = [];

function _missingLabel(song) {
  const missings = [];
  if (!song.display_key) missings.push('キー未設定');
  if (!song.genre || song.genre === '未分類') missings.push('ジャンル未設定');
  return missings.join('・') || '設定済み';
}

function _renderIncompleteOptions() {
  const select = $('#incomplete-song-select');
  if (!select) return;
  const current = select.value;
  select.innerHTML = _incompleteSongs.length
    ? `<option value="">― 編集する曲を選んでください ―</option>` + _incompleteSongs.map((song) => `
      <option value="${song.id}">${escapeHtml(song.title)} / ${escapeHtml(song.artist || '')}（${_missingLabel(song)}）</option>`).join('')
    : `<option value="">― 未設定の曲はありません ―</option>`;
  if (current && _incompleteSongs.some((s) => String(s.id) === current)) select.value = current;
}

/** 未設定プルダウンで保存した行をキャッシュに反映し、選択肢を更新する */
function _afterIncompleteSave(row) {
  const song = _incompleteSongs.find((s) => String(s.id) === String(row.dataset.songId));
  if (!song) return;
  song.title = row.querySelector('[data-field="title"]').value;
  song.artist = row.querySelector('[data-field="artist"]').value;
  song.display_key = row.querySelector('[data-field="displayKey"]').value;
  song.genre = row.querySelector('[data-field="genre"]').value;
  if (_missingLabel(song) === '設定済み') {
    _incompleteSongs = _incompleteSongs.filter((s) => s !== song);
    _renderIncompleteOptions();
    $('#incomplete-song-box').innerHTML = '';
  } else {
    _renderIncompleteOptions();
    $('#incomplete-song-select').value = String(song.id);
  }
  $('#incomplete-status').textContent = `保存しました。残り${_incompleteSongs.length}件`;
}

function renderSync(data, elapsed) {
  const stats = data.combined?.stats || {};
  const update = parseDate(stats.updateDate);
  const now = new Date();
  const ageDays = update ? Math.floor((now - update) / 86400000) : null;
  const newestStream = parseDate(stats.newestStream || stats.updateDate);
  const rows = [
    statusRow('API応答', `${formatNumber(elapsed)}ms`, elapsed < 3000 ? 'ok' : 'warn'),
    statusRow('スプシ更新日', fmtDate(update), ageDays != null && ageDays <= 3 ? 'ok' : 'warn'),
    statusRow('更新から', ageDays == null ? '—' : `${ageDays}日`, ageDays != null && ageDays <= 3 ? 'ok' : 'warn'),
    statusRow('最新歌枠日', fmtDate(newestStream), 'ok'),
  ];
  $('#sync-status').innerHTML = rows.join('');
  const ok = elapsed < 3000 && (ageDays == null || ageDays <= 3);
  $('#sync-badge').textContent = ok ? '良好' : '要確認';
  $('#sync-badge').classList.toggle('accent', ok);
}

/* ─── 確認が必要な項目 ────────────────────────────────────────────────────── */

const IGNORED_ISSUES_KEY = 'adminIgnoredIssues';

/** 直近の指摘。確認済みを付け外ししたときに再描画するため持っておく */
let _qualityIssues = [];

function _loadIgnoredIssues() {
  try {
    const raw = JSON.parse(localStorage.getItem(IGNORED_ISSUES_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((k) => typeof k === 'string') : [];
  } catch (_) {
    return [];
  }
}

function _saveIgnoredIssues(keys) {
  try { localStorage.setItem(IGNORED_ISSUES_KEY, JSON.stringify(keys)); } catch (_) { /* 保存できなくても表示は続ける */ }
}

function _issueRowHtml(issue, isIgnored) {
  const key = issueKey(issue);
  return `
    <tr${isIgnored ? ' class="is-ignored"' : ''}>
      <td>${escapeHtml(issue.type)}</td>
      <td>${escapeHtml(issue.place)}</td>
      <td>${escapeHtml(issue.detail)}</td>
      <td><button class="btn ghost issue-ack" type="button" data-issue-key="${escapeHtml(key)}">${isIgnored ? '戻す' : '確認済み'}</button></td>
    </tr>`;
}

function renderQuality(data) {
  if (data) _qualityIssues = collectDatasetIssues(data);
  const issues = _qualityIssues;

  // 直った指摘の鍵は捨てる。残すと、同じ内容が再発したときに黙って隠れてしまう
  const ignoredKeys = pruneIgnored(_loadIgnoredIssues(), issues);
  _saveIgnoredIssues(ignoredKeys);

  const { active, ignored } = partitionIssues(issues, ignoredKeys);
  const summary = summarizeIssues(active);
  const severe = active.filter(issue => ['履歴未確認', '曲数不一致'].includes(issue.type)).length;

  $('#quality-summary').innerHTML = [
    statusRow('履歴未確認', formatNumber(summary['履歴未確認'] || 0), (summary['履歴未確認'] || 0) ? 'warn' : 'ok'),
    statusRow('曲数不一致', formatNumber(summary['曲数不一致'] || 0), (summary['曲数不一致'] || 0) ? 'warn' : 'ok'),
    statusRow('ジャンル未分類', formatNumber(summary['ジャンル未分類'] || 0), (summary['ジャンル未分類'] || 0) ? 'warn' : 'ok'),
    statusRow('同一枠内重複', formatNumber(summary['同一枠内重複'] || 0), 'ok'),
  ].join('');
  $('#quality-badge').textContent = severe ? '要確認' : '良好';
  $('#quality-badge').classList.toggle('accent', !severe);
  $('#issue-count').textContent = `${active.length}件`;

  const countEl = $('#issue-ignored-count');
  if (countEl) countEl.textContent = ignored.length ? `確認済み ${ignored.length}件` : '';

  const showIgnored = !!$('#issue-show-ignored')?.checked;
  const rows = [
    ...active.slice(0, 100).map((issue) => _issueRowHtml(issue, false)),
    ...(showIgnored ? ignored.map((issue) => _issueRowHtml(issue, true)) : []),
  ];
  $('#quality-rows').innerHTML = rows.join('')
    || `<tr><td colspan="4">${ignored.length ? 'すべて確認済みです' : '大きな問題は見つかりませんでした'}</td></tr>`;
}

function initQualityReview() {
  $('#quality-rows')?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-issue-key]');
    if (!btn) return;
    _saveIgnoredIssues(toggleIgnored(_loadIgnoredIssues(), btn.dataset.issueKey));
    renderQuality(null);
  });

  $('#issue-show-ignored')?.addEventListener('change', () => renderQuality(null));

  $('#issue-reset-btn')?.addEventListener('click', () => {
    if (!_loadIgnoredIssues().length) return;
    if (!confirm('確認済みをすべて戻します。よろしいですか？')) return;
    _saveIgnoredIssues([]);
    renderQuality(null);
  });
}

function loadChannels() {
  const channelSelect = $('#channel');
  const channels = Object.values(CHANNELS);
  channelSelect.innerHTML = channels.map((channel) => (
    `<option value="${escapeHtml(channel.id)}">${escapeHtml(channel.label)}</option>`
  )).join('');
  channelSelect.value = CHANNELS[DEFAULT_CHANNEL] ? DEFAULT_CHANNEL : channels[0]?.id || '';
}

async function loadStatus() {
  setBadge(false, '確認中');
  $('#api-detail').textContent = '公開用の静的データを読み込んでいます。';
  $('#channel-rows').innerHTML = '<tr><td colspan="5">読み込み中</td></tr>';
  $('#sync-status').innerHTML = '<div class="admin-note">確認中</div>';
  $('#quality-summary').innerHTML = '<div class="admin-note">確認中</div>';
  $('#quality-rows').innerHTML = '<tr><td colspan="3">読み込み中</td></tr>';

  const started = performance.now();
  try {
    const data = await loadAll();
    const elapsed = Math.round(performance.now() - started);
    const combined = data.combined || {};
    const stats = combined.stats || {};

    setBadge(true, '正常');
    $('#api-stats').innerHTML = [
      stat('曲数', formatNumber(stats.repertoire), '曲'),
      stat('歌枠', formatNumber(stats.streams), '枠'),
      stat('応答', formatNumber(elapsed), 'ms'),
    ].join('');
    $('#api-detail').textContent = `最新データ: ${fmtDate(parseDate(stats.updateDate))} / 公開サイトと同じ静的JSONを確認しています。`;
    renderSync(data, elapsed);
    renderQuality(data);
    // 先に開いた枠や検索で足した曲(公開データに未反映)は残す
    updateSongCatalogFromDataset(data);

    const channels = Object.values(data.channels || {});
    $('#channel-rows').innerHTML = channels.map((channel) => {
      const s = channel.stats || {};
      return `
        <tr>
          <td>${s.channelLabel || s.channelId || '-'}</td>
          <td>${formatNumber(s.repertoire)}</td>
          <td>${formatNumber(s.streams)}</td>
          <td>${formatNumber(s.total)}</td>
          <td>${fmtDate(parseDate(s.updateDate))}</td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="5">チャンネルデータがありません</td></tr>';
  } catch (error) {
    setBadge(false, 'エラー');
    $('#api-stats').innerHTML = [
      stat('曲数', '-'),
      stat('歌枠', '-'),
      stat('応答', '-'),
    ].join('');
    $('#api-detail').textContent = `API確認に失敗しました: ${error.message || String(error)}`;
    $('#channel-rows').innerHTML = '<tr><td colspan="5">取得できませんでした</td></tr>';
    $('#sync-status').innerHTML = '<div class="admin-note">取得できませんでした</div>';
    $('#quality-summary').innerHTML = '<div class="admin-note">取得できませんでした</div>';
    $('#quality-rows').innerHTML = '<tr><td colspan="3">取得できませんでした</td></tr>';
  }
}

function initManagement() {
  const streamedOn = $('#streamed-on');
  if (streamedOn && !streamedOn.value) streamedOn.valueAsDate = new Date();
  loadChannels();

  $('#preview-stream')?.addEventListener('click', async () => {
    $('#stream-status').textContent = 'プレビュー中...';
    try {
      const data = await adminApi('preview-stream', streamFormData());
      renderPreview(data.songs);
      $('#stream-status').textContent = `${data.songs.length}曲を確認しました。`;
    } catch (error) {
      $('#stream-status').textContent = error.message || String(error);
    }
  });

  $('#submit-stream')?.addEventListener('click', async () => {
    if (!confirm('この歌枠をD1に登録します。よろしいですか？')) return;
    $('#stream-status').textContent = '登録中...';
    try {
      const data = await adminApi('streams', streamFormData());
      $('#stream-status').textContent = `登録しました: stream_id=${data.streamId}, ${data.songCount}曲。必要なら静的データ生成を開始してください。`;
      $('#preview-box').innerHTML = '';
      loadStatus();
    } catch (error) {
      $('#stream-status').textContent = error.message || String(error);
    }
  });

  $('#search-songs')?.addEventListener('click', async () => {
    $('#meta-status').textContent = '検索中...';
    try {
      const data = await adminApi(`songs/search?q=${encodeURIComponent($('#song-query').value)}`);
      renderSongMeta(data.songs);
      $('#meta-status').textContent = `${data.songs.length}件`;
    } catch (error) {
      $('#meta-status').textContent = error.message || String(error);
    }
  });

  $('#song-meta-box')?.addEventListener('click', (event) => {
    handleSongMetaClick(event, $('#meta-status'));
  });

  // ドロップダウン外クリックで閉じる
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.key-picker')) {
      document.querySelectorAll('.key-add-menu').forEach(m => m.classList.remove('is-open'));
    }
  });

  $('#sync-keys')?.addEventListener('click', async () => {
    if (!confirm('SpreadsheetからD1のキー/ジャンルを同期します。よろしいですか？')) return;
    $('#meta-status').textContent = '同期中...';
    try {
      const data = await adminApi('key-reference/sync-url', { url: $('#key-sheet-url').value });
      $('#meta-status').textContent = `同期しました: updated=${data.updated}, skipped=${data.skipped}\ncolumns=${JSON.stringify(data.detectedColumns)}`;
    } catch (error) {
      $('#meta-status').textContent = error.message || String(error);
    }
  });

  $('#sync-key-csv')?.addEventListener('click', async () => {
    const file = $('#key-csv-file').files[0];
    if (!file) {
      $('#meta-status').textContent = 'CSVファイルを選んでください';
      return;
    }
    if (!confirm('CSVからD1のキー/ジャンルを同期します。よろしいですか？')) return;
    $('#meta-status').textContent = 'CSV同期中...';
    try {
      const data = await adminApi('key-reference/import-csv', { csvText: await file.text() });
      $('#meta-status').textContent = `同期しました: updated=${data.updated}, skipped=${data.skipped}\ncolumns=${JSON.stringify(data.detectedColumns)}`;
    } catch (error) {
      $('#meta-status').textContent = error.message || String(error);
    }
  });

  $('#load-incomplete')?.addEventListener('click', async () => {
    const filter = $('#incomplete-filter').value;
    $('#incomplete-status').textContent = '読み込み中...';
    $('#incomplete-song-box').innerHTML = '';
    try {
      const data = await adminApi(`songs/incomplete?missing=${encodeURIComponent(filter)}&limit=200`);
      _incompleteSongs = data.songs;
      _renderIncompleteOptions();
      const note = data.songs.length >= 200 ? '（上限200件に達した可能性があります）' : '';
      $('#incomplete-status').textContent = `${data.songs.length}件${note}`;
    } catch (error) {
      $('#incomplete-status').textContent = error.message || String(error);
    }
  });

  $('#incomplete-song-select')?.addEventListener('change', () => {
    const id = $('#incomplete-song-select').value;
    const song = _incompleteSongs.find((s) => String(s.id) === id);
    if (!song) {
      $('#incomplete-song-box').innerHTML = '';
      return;
    }
    renderSongMeta([song]);
  });

  $('#incomplete-song-box')?.addEventListener('click', async (event) => {
    const row = await handleSongMetaClick(event, $('#incomplete-status'));
    if (row) _afterIncompleteSave(row);
  });

  /** 曲の統合 (誤登録の修正) 用の候補 */
  let _mergeCandidates = [];

  function _mergeCandidateLabel(id) {
    const song = _mergeCandidates.find((s) => String(s.id) === String(id));
    if (!song) return '―';
    return `${song.title} / ${song.artist || ''}`
      + `（キー: ${song.display_key || '未設定'}・ジャンル: ${song.genre || '未設定'}）[id=${song.id}]`;
  }

  function _renderMergeOptions() {
    for (const selId of ['#merge-source-select', '#merge-target-select']) {
      const select = $(selId);
      if (!select) continue;
      const current = select.value;
      select.innerHTML = _mergeCandidates.length
        ? `<option value="">― 選んでください ―</option>` + _mergeCandidates.map((song) => `
          <option value="${song.id}">${escapeHtml(song.title)} / ${escapeHtml(song.artist || '')}</option>`).join('')
        : `<option value="">― 候補がありません ―</option>`;
      if (current && _mergeCandidates.some((s) => String(s.id) === current)) select.value = current;
    }
    const src = $('#merge-source-select')?.value;
    const dst = $('#merge-target-select')?.value;
    if ($('#merge-detail')) {
      $('#merge-detail').textContent = (src || dst)
        ? `統合元: ${_mergeCandidateLabel(src)} → 統合先: ${_mergeCandidateLabel(dst)}`
        : '';
    }
  }

  $('#merge-search-btn')?.addEventListener('click', async () => {
    $('#merge-status').textContent = '検索中...';
    try {
      const data = await adminApi(`songs/search?q=${encodeURIComponent($('#merge-query').value)}`);
      _mergeCandidates = data.songs;
      _renderMergeOptions();
      $('#merge-status').textContent = `${data.songs.length}件`;
    } catch (error) {
      $('#merge-status').textContent = error.message || String(error);
    }
  });

  $('#merge-source-select')?.addEventListener('change', _renderMergeOptions);
  $('#merge-target-select')?.addEventListener('change', _renderMergeOptions);

  $('#merge-run')?.addEventListener('click', async () => {
    const src = $('#merge-source-select').value;
    const dst = $('#merge-target-select').value;
    if (!src || !dst) {
      $('#merge-status').textContent = '統合元と統合先を選んでください';
      return;
    }
    if (src === dst) {
      $('#merge-status').textContent = '同じ曲同士は統合できません';
      return;
    }
    const s = _mergeCandidates.find((x) => String(x.id) === src);
    const t = _mergeCandidates.find((x) => String(x.id) === dst);
    if (!confirm(`「${s.title} / ${s.artist}」(id=${src}) を「${t.title} / ${t.artist}」(id=${dst}) へ統合します。統合元は削除されます。よろしいですか？`)) return;
    $('#merge-status').textContent = '統合中...';
    try {
      const data = await adminApi('songs/merge', {
        sourceSongId: Number(src),
        targetSongId: Number(dst),
      });
      $('#merge-status').textContent = `統合しました: セトリ${data.movedStreamSongs}行・統計${data.movedStats}件を移動。`
        + (data.deletedArtistId ? `アーティスト(id=${data.deletedArtistId})も削除しました。` : '')
        + '必要なら静的データ生成を開始してください。';
      _mergeCandidates = _mergeCandidates.filter((x) => String(x.id) !== String(src));
      _renderMergeOptions();
    } catch (error) {
      $('#merge-status').textContent = error.message || String(error);
    }
  });

  $('#generate-static-data')?.addEventListener('click', async () => {
    if (!confirm('GitHub Actionsで静的データ生成を開始します。よろしいですか？')) return;
    $('#static-status').textContent = 'GitHub Actionsを起動中...';
    try {
      const data = await adminApi('static-data/generate', {});
      $('#static-status').textContent = `起動しました: ${data.owner}/${data.repo} / ${data.workflow}\nGitHub Actions完了後、Pagesへ自動反映されます。`;
    } catch (error) {
      $('#static-status').textContent = error.message || String(error);
    }
  });
}

/* ─── 起動 ───────────────────────────────────────────────────────────────── */

$('#refresh-status').addEventListener('click', loadStatus);
initManagement();
initQualityReview();
loadStatus();
initTimestamps();
initMusicVideos();
initStreamEdit();
initTimestampMarker();
