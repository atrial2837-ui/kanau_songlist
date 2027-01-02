/**
 * タイムスタンプ打刻ツール UI。
 */
import { $, escapeHtml } from '../utils.js';
import { CHANNELS, DEFAULT_CHANNEL } from '../config.js';
import { adminApi } from './admin-api.js';
import {
  COMMENT_TEMPLATES,
  DEFAULT_META_ROWS,
  formatSeconds,
  parseTimeInput,
  createMarks,
  setMark,
  nextUnmarkedIndex,
  endTargetIndex,
  findMarkIssues,
  nextAnchor,
  prevAnchor,
  nextJumpTarget,
  coverageState,
  streamOptionLabel,
  buildCommentText,
  buildSavePayload,
  marksFromItems,
} from './timestamp-marker.js';
import { matchSetlist, findInversions } from './timestamp-matcher.js';
import { parseSetlistText } from './setlist-rows.js';
import { _matchSongIdx, _parseTsCommentLine } from '../player/timestamps/parser.js';

/* ─── タイムスタンプ打刻 ─────────────────────────────────────────────────── */

/**
 * 固定コメントが無い歌枠に時刻を付けるためのツール。
 * 曲の開始と終了を打刻し、コメント用テキストは両方を、D1 へは開始だけを保存する
 * （community_timestamps は1曲1時刻で、サイトが使うのは開始地点のため）。
 */

const MK_SEEK_STEPS = { normal: 5, shift: 30, ctrl: 300 };

let _mkStream = null;      // { id, sourceIndex, channelCode, videoId, title }
let _mkSongs = [];         // [{ title, artist }]
let _mkMarks = [];         // [{ start, end }]
let _mkMeta = { start: null, voice: null };
let _mkTarget = 0;         // 打刻対象の曲
let _mkAnchors = [];       // チャットの山（秒）
let _mkCoverage = {};      // 枠番号 → D1 に入っている曲数（プルダウンの済/未表示用）
let _mkStreams = [];       // 読み込んだ歌枠一覧（絞り込みの切り替えで再描画するため保持）
let _mkPlayer = null;
let _mkTicker = null;
let _mkCommentDirty = false; // プレビューを手直ししたら自動再生成しない

const _mkVideoId = (url) => (String(url || '').match(/(?:live\/|v=|youtu\.be\/|shorts\/|embed\/)([A-Za-z0-9_-]{11})/) || [])[1] || '';
const _mkDuration = () => (_mkPlayer?.getDuration ? Math.floor(_mkPlayer.getDuration()) : 0);

// seekTo の直後は getCurrentTime() がしばらく前の値を返すため、
// 指示した位置を覚えておき、キー連打でシークが積み上がるようにする。
let _mkPendingSeek = null;
let _mkPendingTimer = null;

/** いま何秒地点にいるか。シーク直後は指示値を優先する。 */
function _mkTime() {
  if (_mkPendingSeek != null) return _mkPendingSeek;
  return _mkPlayer?.getCurrentTime ? Math.floor(_mkPlayer.getCurrentTime()) : 0;
}

function _mkSeek(seconds) {
  if (!_mkPlayer?.seekTo) return;
  const duration = _mkDuration();
  const to = Math.max(0, duration ? Math.min(seconds, duration) : seconds);
  _mkPendingSeek = to;
  _mkPlayer.seekTo(to, true);
  _mkRenderNow(to);
  // プレイヤーが追いついたら実測値に戻す
  clearTimeout(_mkPendingTimer);
  _mkPendingTimer = setTimeout(() => { _mkPendingSeek = null; }, 700);
}

function _mkRenderNow(seconds) {
  const el = $('#marker-current');
  if (el) el.textContent = formatSeconds(seconds ?? _mkTime());
}

/** YouTube IFrame API を読み込む（1度だけ）。 */
function _mkLoadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve();
  if (!_mkLoadYouTubeApi._promise) {
    _mkLoadYouTubeApi._promise = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(s);
    });
  }
  return _mkLoadYouTubeApi._promise;
}

/**
 * 歌枠プルダウンを描き直す。
 * 「未登録のみ」が入っていれば、全曲そろっている枠を隠して選びやすくする。
 * 打ち直したいときのためにチェックを外せば全件出る。
 */
function _mkRenderStreamOptions() {
  const select = $('#marker-stream');
  const status = $('#marker-status');
  if (!select) return;

  const counts = { done: 0, partial: 0, none: 0 };
  const rows = _mkStreams.map((s) => {
    const covered = _mkCoverage[s.source_index] ?? 0;
    const state = coverageState(s.song_count, covered).state;
    counts[state]++;
    return { stream: s, covered, state };
  });

  const onlyUnregistered = !!$('#marker-unregistered-only')?.checked;
  const shown = onlyUnregistered ? rows.filter((r) => r.state !== 'done') : rows;

  const keep = select.value;
  select.innerHTML = shown.map((r) =>
    `<option value="${r.stream.id}">${escapeHtml(streamOptionLabel(r.stream, r.covered))}</option>`
  ).join('');
  // 絞り込みを切り替えても、選んでいた枠が残っていれば選択を維持する
  if (keep && shown.some((r) => String(r.stream.id) === keep)) select.value = keep;

  if (!status) return;
  const summary = `✓済み ${counts.done} / △一部 ${counts.partial} / 未 ${counts.none}`;
  if (!_mkStreams.length) {
    status.textContent = '歌枠がありません。';
  } else if (!shown.length) {
    status.textContent = `全${_mkStreams.length}件すべて登録済みです（${summary}）。打ち直すにはチェックを外してください。`;
  } else {
    status.textContent = `${shown.length}件を表示中（全${_mkStreams.length}件: ${summary}）。打刻する枠を選んで「この枠を開く」を押してください。`;
  }
}

function _mkRowHtml(song, i) {
  const mark = _mkMarks[i] || {};
  const isTarget = i === _mkTarget;
  return `
    <tr data-mk-row="${i}" class="${isTarget ? 'is-target' : ''}">
      <td class="marker-pos">${i + 1}</td>
      <td class="marker-song">
        <div class="marker-title">${escapeHtml(song.title)}</div>
        ${song.artist ? `<div class="marker-artist">${escapeHtml(song.artist)}</div>` : ''}
      </td>
      <td><input class="marker-time" data-mk-field="start" data-mk-index="${i}"
        value="${formatSeconds(mark.start)}" placeholder="開始" inputmode="numeric"></td>
      <td><input class="marker-time" data-mk-field="end" data-mk-index="${i}"
        value="${formatSeconds(mark.end)}" placeholder="終了" inputmode="numeric"></td>
      <td class="marker-ops">
        <button class="btn ghost" type="button" data-mk-goto="${i}" title="この時刻へ移動"
          ${mark.start == null ? 'disabled' : ''}>▶</button>
        <button class="btn ghost" type="button" data-mk-clear="${i}" title="この曲の打刻を消す">✕</button>
      </td>
    </tr>`;
}

function _mkRenderRows() {
  const wrap = $('#marker-rows-wrap');
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="admin-table-wrap">
      <table class="admin-table marker-table">
        <thead><tr><th>#</th><th>曲</th><th>開始</th><th>終了</th><th></th></tr></thead>
        <tbody>${_mkSongs.map(_mkRowHtml).join('')}</tbody>
      </table>
    </div>`;

  const meta = $('#marker-meta');
  if (meta) {
    meta.innerHTML = DEFAULT_META_ROWS.map((row) => `
      <label class="marker-meta-item">${escapeHtml(row.label)}
        <input class="marker-time" data-mk-meta="${row.key}" value="${formatSeconds(_mkMeta[row.key])}" placeholder="—">
        <button class="btn ghost" type="button" data-mk-meta-set="${row.key}" title="現在位置を入れる">打刻</button>
      </label>`).join('');
  }

  // 打刻の矛盾を出す（保存はできるが気付けるようにする）
  const issues = findMarkIssues(_mkMarks);
  const issueEl = $('#marker-issues');
  if (issueEl) {
    const done = _mkMarks.filter((m) => m.start != null).length;
    issueEl.textContent = issues.length
      ? `⚠ ${issues.map((x) => `${x.index + 1}曲目: ${x.reason}`).join(' / ')}`
      : `${done}/${_mkSongs.length}曲を打刻済み`;
    issueEl.classList.toggle('is-warn', issues.length > 0);
  }

  const row = wrap.querySelector(`[data-mk-row="${_mkTarget}"]`);
  row?.scrollIntoView({ block: 'nearest' });
  _mkRenderComment();
}

/** 打刻内容からコメント用テキストを作り直す。手直し済みなら触らない。 */
function _mkRenderComment(force = false) {
  const box = $('#marker-comment');
  if (!box) return;
  if (_mkCommentDirty && !force) return;
  box.value = buildCommentText(_mkSongs, _mkMarks, {
    template: COMMENT_TEMPLATES[$('#marker-template')?.value]?.template,
    timeFormat: $('#marker-time-format')?.value || 'auto',
    meta: _mkMeta,
    footer: $('#marker-footer')?.value || '',
  });
  _mkCommentDirty = false;
}

function _mkSetTarget(index) {
  if (!_mkSongs.length) return;
  _mkTarget = Math.max(0, Math.min(index, _mkSongs.length - 1));
  _mkRenderRows();
}

/** 現在位置を対象曲の開始/終了に記録する。 */
function _mkMark(field) {
  if (!_mkSongs.length) return;
  if (field === 'end') {
    // 開始を打つと対象は次へ進むので、終了はいま歌い終わった曲に入れる
    const at = endTargetIndex(_mkMarks, _mkTarget);
    if (at < 0) return;
    _mkMarks = setMark(_mkMarks, at, 'end', _mkTime());
    _mkRenderRows();
    return;
  }
  // 打刻するだけで対象は動かさない。
  // 開始→終了を同じ行に続けて入れられるようにし、押し間違えたら押し直せるようにする。
  // 次の曲へは ↓ で移る。
  const marked = _mkTime();
  _mkMarks = setMark(_mkMarks, _mkTarget, 'start', marked);
  _mkRenderRows();
}

/**
 * 次の手がかりへ飛ぶ。
 * チャットの山があれば「いま打った曲の終わり際」に、無ければ等間隔の当たりに着地する。
 *
 * 予測は「次の曲」を基準にする。Space は打刻するだけで対象を動かさないため、
 * 対象そのものを渡すと、いま打った曲の位置を計算してしまう。
 */
function _mkJump(from) {
  const nextIndex = Math.min(_mkTarget + 1, Math.max(0, _mkSongs.length - 1));
  const jump = nextJumpTarget(_mkMarks, nextIndex, _mkDuration(), _mkAnchors, from ?? _mkTime());
  const status = $('#marker-anchor-status');
  if (!jump) {
    if (status) status.textContent = '飛び先を決められませんでした（配信の長さが取れないか、最後の曲です）。';
    return;
  }
  _mkSeek(jump.seconds);
  const how = jump.by === 'anchor' ? 'チャットの山' : '残り時間の等分';
  if (status) status.textContent = `${formatSeconds(jump.seconds)} へ移動しました（${how}）。ズレていたら矢印キーで調整してください。`;
}

function _mkKeydown(event) {
  if ($('#marker-workspace')?.hidden) return;
  const tag = event.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable) return;

  const step = event.ctrlKey ? MK_SEEK_STEPS.ctrl : event.shiftKey ? MK_SEEK_STEPS.shift : MK_SEEK_STEPS.normal;
  const key = event.key;
  const handlers = {
    ' ': () => _mkMark('start'),
    e: () => _mkMark('end'),
    E: () => _mkMark('end'),
    ArrowRight: () => _mkSeek(_mkTime() + step),
    ArrowLeft: () => _mkSeek(_mkTime() - step),
    ArrowDown: () => _mkSetTarget(_mkTarget + 1),
    ArrowUp: () => _mkSetTarget(_mkTarget - 1),
    n: () => { const a = nextAnchor(_mkAnchors, _mkTime()); if (a != null) _mkSeek(a); },
    N: () => { const a = nextAnchor(_mkAnchors, _mkTime()); if (a != null) _mkSeek(a); },
    p: () => { const a = prevAnchor(_mkAnchors, _mkTime()); if (a != null) _mkSeek(a); },
    P: () => { const a = prevAnchor(_mkAnchors, _mkTime()); if (a != null) _mkSeek(a); },
    j: () => _mkJump(),
    J: () => _mkJump(),
    Backspace: () => {
      _mkMarks = setMark(setMark(_mkMarks, _mkTarget, 'start', null), _mkTarget, 'end', null);
      _mkRenderRows();
    },
    k: () => { const s = _mkPlayer?.getPlayerState?.(); s === 1 ? _mkPlayer.pauseVideo() : _mkPlayer?.playVideo?.(); },
    K: () => { const s = _mkPlayer?.getPlayerState?.(); s === 1 ? _mkPlayer.pauseVideo() : _mkPlayer?.playVideo?.(); },
  };
  const handler = handlers[key];
  if (!handler) return;
  event.preventDefault();
  handler();
}

/* ─── 固定コメントの貼り付け取り込み ───────────────────────────────────────── */

/** 直近の照合結果。反映ボタンで打刻表へ書き込むまで持っておく */
let _mkPasteMatched = null;

function _mkPasteReset() {
  _mkPasteMatched = null;
  const apply = $('#marker-paste-apply-btn');
  if (apply) apply.disabled = true;
  const preview = $('#marker-paste-preview');
  if (preview) preview.innerHTML = '';
  const status = $('#marker-paste-status');
  if (status) status.textContent = '';
}

/** 貼り付けた固定コメントをセトリと照合し、結果を表で見せる（まだ反映はしない）。 */
function _mkPasteMatch() {
  const status = $('#marker-paste-status');
  const apply = $('#marker-paste-apply-btn');
  const preview = $('#marker-paste-preview');
  if (apply) apply.disabled = true;

  if (!_mkSongs.length) { status.textContent = '先に歌枠を開いてください。'; return; }
  const comment = $('#marker-paste')?.value || '';
  if (!comment.trim()) { status.textContent = '固定コメントを貼り付けてください。'; return; }

  _mkPasteMatched = matchSetlist(_mkSongs, comment);
  const inversions = new Set(findInversions(_mkPasteMatched).map((v) => v.index));
  const matched = _mkPasteMatched.filter((m) => m.seconds != null).length;

  preview.innerHTML = `
    <div class="admin-table-wrap">
      <table class="admin-table">
        <thead><tr><th>#</th><th>曲名</th><th>アーティスト</th><th>現在</th><th>照合結果</th><th>方法</th></tr></thead>
        <tbody>${_mkSongs.map((song, i) => {
          const m = _mkPasteMatched[i];
          const now = _mkMarks[i]?.start;
          const warn = inversions.has(i);
          const changed = m.seconds != null && now != null && m.seconds !== now;
          return `
          <tr${warn ? ' class="is-warn"' : ''}>
            <td>${i + 1}</td>
            <td>${escapeHtml(song.title)}</td>
            <td>${escapeHtml(song.artist || '')}</td>
            <td>${now != null ? escapeHtml(formatSeconds(now)) : '—'}</td>
            <td><strong>${m.seconds != null ? escapeHtml(formatSeconds(m.seconds)) : '—'}</strong>${changed ? ' <small>(変更)</small>' : ''}</td>
            <td>${warn ? '⚠️ 時刻が前後している' : escapeHtml(m.how || '未割当')}</td>
          </tr>`;
        }).join('')}</tbody>
      </table>
    </div>`;

  const warnText = inversions.size
    ? `　⚠️ 時刻の逆転が${inversions.size}件あります（コメントの誤記か、セトリの並びが実際の歌唱順とずれている可能性）。`
    : '';
  status.textContent = `${matched} / ${_mkSongs.length}曲に割り当てました。${warnText}`;
  if (apply) apply.disabled = matched === 0;
}

/**
 * 照合結果を打刻表へ書き込む。
 * ここでは D1 に保存しない。表で直してから既存の「サイトに開始時刻を保存」で確定させる。
 */
function _mkPasteApply() {
  if (!_mkPasteMatched) return;
  let applied = 0;
  _mkPasteMatched.forEach((m, i) => {
    if (m.seconds == null) return;
    _mkMarks = setMark(_mkMarks, i, 'start', m.seconds);
    applied++;
  });
  _mkTarget = Math.max(0, nextUnmarkedIndex(_mkMarks, 0));
  _mkCommentDirty = false;
  _mkRenderRows();
  $('#marker-paste-status').textContent =
    `${applied}曲を打刻表に反映しました。内容を確認して「サイトに開始時刻を保存」を押すと D1 に保存されます。`;
}

async function _mkOpenStream(streamId, channelCode) {
  const status = $('#marker-status');
  status.textContent = '読み込み中…';
  try {
    const data = await adminApi(`streams/${streamId}/songs`);
    const s = data.stream;
    const videoId = _mkVideoId(s.url);
    if (!videoId) throw new Error('この歌枠のURLから動画IDを取り出せません');

    _mkStream = { id: streamId, sourceIndex: s.source_index, channelCode, videoId, title: s.title, streamedOn: s.streamed_on };
    _mkSongs = parseSetlistText(data.songsText || '').map((r) => ({ title: r.title, artist: r.artist }));
    if (!_mkSongs.length) throw new Error('セトリが空です。先にセトリを登録してください');

    // 打ち直しのため、既に保存済みの開始時刻を読み戻す
    let existing = [];
    try {
      const got = await adminApi(`timestamps/approved?channelCode=${encodeURIComponent(channelCode)}&streamIndex=${s.source_index}`);
      existing = got.items || [];
    } catch (_) { /* 未保存なら空のままでよい */ }

    _mkMarks = marksFromItems(existing, _mkSongs.length);
    _mkMeta = { start: null, voice: null };
    _mkTarget = Math.max(0, nextUnmarkedIndex(_mkMarks, 0));
    _mkCommentDirty = false;
    // 別の枠を開いたら、前の枠の貼り付け内容と照合結果は捨てる
    const pasteBox = $('#marker-paste');
    if (pasteBox) pasteBox.value = '';
    _mkPasteReset();

    $('#marker-workspace').hidden = false;
    $('#marker-badge').textContent = `${channelCode === 'new' ? '新' : '旧'}ch #${s.source_index}`;
    status.textContent = existing.length
      ? `${s.streamed_on} ${s.title || ''}（保存済み ${existing.length}曲を読み込みました）`
      : `${s.streamed_on} ${s.title || ''}`;

    await _mkLoadYouTubeApi();
    if (_mkPlayer?.destroy) { _mkPlayer.destroy(); _mkPlayer = null; }
    $('#marker-player').innerHTML = '';
    _mkPlayer = new window.YT.Player($('#marker-player'), {
      videoId,
      playerVars: { rel: 0, modestbranding: 1, playsinline: 1 },
      events: {
        onReady: () => {
          const dur = _mkDuration();
          $('#marker-duration').textContent = dur ? `/ 全体 ${formatSeconds(dur)}` : '';
          _mkRenderNow(0);
        },
      },
    });

    clearInterval(_mkTicker);
    _mkTicker = setInterval(() => { if (!$('#marker-workspace').hidden) _mkRenderNow(); }, 250);
    _mkRenderRows();
  } catch (err) {
    status.textContent = `エラー: ${err.message || err}`;
  }
}

export function initTimestampMarker() {
  const channelSel = $('#marker-channel');
  if (!channelSel) return;

  channelSel.innerHTML = Object.values(CHANNELS)
    .map((ch) => `<option value="${escapeHtml(ch.id)}">${escapeHtml(ch.label)}</option>`).join('');
  channelSel.value = CHANNELS[DEFAULT_CHANNEL] ? DEFAULT_CHANNEL : Object.values(CHANNELS)[0]?.id || '';

  $('#marker-template').innerHTML = Object.entries(COMMENT_TEMPLATES)
    .map(([key, t]) => `<option value="${key}">${escapeHtml(t.label)}</option>`).join('');

  $('#marker-load-streams-btn')?.addEventListener('click', async () => {
    const status = $('#marker-status');
    status.textContent = '読み込み中…';
    try {
      const channelCode = channelSel.value;
      // 枠一覧と「どの枠が何曲入っているか」を同時に取る（1件ずつ問い合わせない）
      const [data, cov] = await Promise.all([
        adminApi(`streams?channelCode=${encodeURIComponent(channelCode)}`),
        adminApi(`timestamps/coverage?channelCode=${encodeURIComponent(channelCode)}`).catch(() => ({ coverage: {} })),
      ]);
      _mkStreams = data.streams || [];
      _mkCoverage = cov.coverage || {};
      _mkRenderStreamOptions();
    } catch (err) {
      status.textContent = `エラー: ${err.message || err}`;
    }
  });

  $('#marker-unregistered-only')?.addEventListener('change', _mkRenderStreamOptions);

  $('#marker-paste-match-btn')?.addEventListener('click', _mkPasteMatch);
  $('#marker-paste-apply-btn')?.addEventListener('click', _mkPasteApply);

  $('#marker-open-btn')?.addEventListener('click', () => {
    const id = Number($('#marker-stream')?.value);
    if (!id) { $('#marker-status').textContent = '先に歌枠一覧を読み込んで選択してください。'; return; }
    _mkOpenStream(id, channelSel.value);
  });

  // 行の操作（時刻の直接入力・移動・消去）
  $('#marker-rows-wrap')?.addEventListener('change', (event) => {
    const input = event.target.closest('[data-mk-field]');
    if (!input) return;
    const seconds = parseTimeInput(input.value);
    if (input.value.trim() && seconds == null) { input.classList.add('is-invalid'); return; }
    input.classList.remove('is-invalid');
    _mkMarks = setMark(_mkMarks, Number(input.dataset.mkIndex), input.dataset.mkField, seconds);
    _mkRenderRows();
  });

  // 固定コメントをセトリと照合し、開始・終了時刻を打刻表へ反映する。
  $('#marker-import-comments-btn')?.addEventListener('click', () => {
    const text = $('#marker-import-comments')?.value || '';
    let matched = 0;
    let parsedCount = 0;
    const outcomes = [];
    for (const line of text.split(/\r?\n/)) {
      const parsed = _parseTsCommentLine(line);
      if (!parsed) continue;
      parsedCount++;
      const index = _matchSongIdx(parsed.title, parsed.artist, _mkSongs);
      if (index < 0) {
        outcomes.push(`<li class="marker-import-unmatched">照合なし: ${escapeHtml(parsed.title)}（${escapeHtml(parsed.start)}${parsed.end ? ` → ${escapeHtml(parsed.end)}` : ''}）</li>`);
        continue;
      }
      const start = parseTimeInput(parsed.start);
      const end = parsed.end ? parseTimeInput(parsed.end) : null;
      _mkMarks = setMark(_mkMarks, index, 'start', start);
      if (end != null) _mkMarks = setMark(_mkMarks, index, 'end', end);
      matched++;
      const song = _mkSongs[index];
      outcomes.push(`<li class="marker-import-matched"><strong>${escapeHtml(song.title)}</strong> — 開始 ${formatSeconds(start)} / 終了 ${end == null ? '未指定（既存値を保持）' : formatSeconds(end)}</li>`);
    }
    _mkRenderRows();
    const status = $('#marker-import-comments-status');
    if (status) status.innerHTML = `<p>${parsedCount}行を解析し、${matched}曲に反映しました。下の開始・終了欄にも反映値を表示しています。</p>${outcomes.length ? `<ul>${outcomes.join('')}</ul>` : ''}`;
  });

  $('#marker-rows-wrap')?.addEventListener('click', (event) => {
    const goto = event.target.closest('[data-mk-goto]');
    if (goto) {
      const mark = _mkMarks[Number(goto.dataset.mkGoto)];
      if (mark?.start != null) _mkSeek(mark.start);
      return;
    }
    const clear = event.target.closest('[data-mk-clear]');
    if (clear) {
      const i = Number(clear.dataset.mkClear);
      _mkMarks = setMark(setMark(_mkMarks, i, 'start', null), i, 'end', null);
      _mkRenderRows();
      return;
    }
    // 時刻入力をクリックしたときは行選択による再描画を避け、入力フォーカスを保つ。
    if (event.target.closest('[data-mk-field]')) return;
    const row = event.target.closest('[data-mk-row]');
    if (row) _mkSetTarget(Number(row.dataset.mkRow));
  });

  // 配信の頭（start / 声入り）
  $('#marker-meta')?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-mk-meta-set]');
    if (!btn) return;
    _mkMeta = { ..._mkMeta, [btn.dataset.mkMetaSet]: _mkTime() };
    _mkRenderRows();
  });
  $('#marker-meta')?.addEventListener('change', (event) => {
    const input = event.target.closest('[data-mk-meta]');
    if (!input) return;
    _mkMeta = { ..._mkMeta, [input.dataset.mkMeta]: parseTimeInput(input.value) };
    _mkRenderRows();
  });

  // チャットの山を読み込む
  $('#marker-anchor-file')?.addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const json = JSON.parse(await file.text());
      // 拍手の山（曲の終わり）を主に、全体の山も混ぜて移動先を細かくする
      const seconds = [...(json.applausePeaks || []), ...(json.allPeaks || [])]
        .map((p) => Number(p.seconds)).filter(Number.isFinite);
      _mkAnchors = [...new Set(seconds)].sort((a, b) => a - b);
      $('#marker-anchor-status').textContent = `チャットの山 ${_mkAnchors.length}箇所を読み込みました。N / P キーで前後に飛べます。`;
    } catch (err) {
      $('#marker-anchor-status').textContent = `読み込めませんでした: ${err.message || err}`;
    }
  });

  // コメント書き出し
  for (const id of ['#marker-template', '#marker-time-format', '#marker-footer']) {
    $(id)?.addEventListener('change', () => _mkRenderComment(true));
  }
  $('#marker-comment')?.addEventListener('input', () => { _mkCommentDirty = true; });
  $('#marker-regen-btn')?.addEventListener('click', () => {
    _mkCommentDirty = false;
    _mkRenderComment(true);
    $('#marker-copy-status').textContent = '打刻内容から作り直しました。';
  });
  $('#marker-copy-btn')?.addEventListener('click', async () => {
    const text = $('#marker-comment').value;
    try {
      await navigator.clipboard.writeText(text);
      $('#marker-copy-status').textContent = `コピーしました（${text.split('\n').length}行）。`;
    } catch (_) {
      $('#marker-comment').select();
      $('#marker-copy-status').textContent = 'コピーできなかったので選択しました。Ctrl+C を押してください。';
    }
  });

  // 保存（サイト用は開始時刻だけ）
  $('#marker-save-btn')?.addEventListener('click', async () => {
    if (!_mkStream) return;
    const items = buildSavePayload(_mkMarks);
    const issues = findMarkIssues(_mkMarks);
    const warn = issues.length ? `\n\n⚠ ${issues.map((x) => `${x.index + 1}曲目: ${x.reason}`).join('\n')}` : '';
    if (!confirm(`${items.length}曲の開始時刻をサイトに保存します（この枠の既存の承認済みは置き換わります）。${warn}`)) return;
    $('#marker-save-status').textContent = '保存中…';
    try {
      const res = await adminApi('timestamps/bulk', {
        channelCode:  _mkStream.channelCode,
        streamIndex:  _mkStream.sourceIndex,
        items,
        reviewerNote: '管理画面の打刻ツール',
      });
      $('#marker-save-status').textContent = `保存しました: ${res.count}曲。サイトの曲詳細から各曲の開始地点へ飛べるようになります。`;
      // プルダウンの表示を保存結果に合わせる（読み込み直さずに済むように）。
      // 「未登録のみ」表示中なら、埋まった枠はここで一覧から外れる。
      _mkCoverage[_mkStream.sourceIndex] = res.count;
      _mkRenderStreamOptions();
    } catch (err) {
      $('#marker-save-status').textContent = `エラー: ${err.message || err}`;
    }
  });

  $('#marker-clear-btn')?.addEventListener('click', () => {
    if (!confirm('この枠の打刻をすべて消します（保存はまだ行いません）。よろしいですか？')) return;
    _mkMarks = createMarks(_mkSongs.length);
    _mkMeta = { start: null, voice: null };
    _mkTarget = 0;
    _mkCommentDirty = false;
    _mkRenderRows();
  });

  document.addEventListener('keydown', _mkKeydown);
}

