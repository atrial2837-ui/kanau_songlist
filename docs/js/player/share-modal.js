/**
 * 動画共有モーダル。
 */
import { $, youtubeVideoId } from '../utils.js';
import { icon } from '../icons.js';
import { readUrlState } from '../url-state.js';
import { _svBuildShareUrl } from './share-url.js';
import { fmtTs } from './timestamp-ui.js';

/**
 * @param {{ getCurrentTime: (fallback?: number) => number }} deps
 */
export function createShareModal({ getCurrentTime }) {
function initShareModal() {
  if ($('#sv-share-modal')) return;
  const modal = document.createElement('div');
  modal.id = 'sv-share-modal';
  modal.hidden = true;
  modal.innerHTML = `
    <div class="sv-share-backdrop"></div>
    <div class="sv-share-dialog" role="dialog" aria-modal="true" aria-label="動画を共有">
      <div class="sv-share-head">
        <span class="sv-share-head-icon">${icon('heart')}</span>
        <span class="sv-share-head-title">この歌枠をおすそわけ</span>
        <button class="sv-share-close" id="sv-share-close" type="button" aria-label="閉じる">${icon('close')}</button>
      </div>
      <div class="sv-share-charm" aria-hidden="true">
        <span></span><span></span><span></span>
      </div>
      <div class="sv-share-video">
        <span class="sv-share-video-icon">${icon('music')}</span>
        <span class="sv-share-video-title" id="sv-share-video-title"></span>
      </div>
      <label class="sv-share-ts" id="sv-share-ts-row">
        <input type="checkbox" id="sv-share-ts-check">
        <span class="sv-share-ts-toggle" aria-hidden="true"></span>
        <span class="sv-share-ts-text"><strong id="sv-share-ts-label">0:00</strong> から聴いてもらう</span>
      </label>
      <div class="sv-share-url-row">
        <input class="sv-share-url" id="sv-share-url" type="text" readonly aria-label="共有リンク">
        <button class="sv-share-copy" id="sv-share-copy" type="button">リンクをコピー</button>
      </div>
      <div class="sv-share-sns">
        <a class="sv-share-sns-btn sv-share-x" id="sv-share-x" href="#" target="_blank" rel="noopener">Xにのせる</a>
        <a class="sv-share-sns-btn sv-share-line" id="sv-share-line" href="#" target="_blank" rel="noopener">LINEで送る</a>
        <button class="sv-share-sns-btn sv-share-native" id="sv-share-native" type="button" hidden>ほかにも共有</button>
      </div>
      <div class="sv-share-foot">好きなところから、そっと届けられます</div>
    </div>`;
  document.body.appendChild(modal);

  const close = () => { modal.hidden = true; };
  modal.querySelector('.sv-share-backdrop').addEventListener('click', close);
  $('#sv-share-close').addEventListener('click', close);
  // Esc は capture で先取りし、ビューワー側の Esc 処理（閉じる）を抑止する
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  }, { capture: true });

  const rebuild = () => {
    const st = modal._shareState;
    if (!st) return;
    const useT = $('#sv-share-ts-check')?.checked && st.t > 0;
    const url = _svBuildShareUrl(st.id, st.t, { includeTime: useT });
    const input = $('#sv-share-url');
    if (input) input.value = url;
    const text = st.title ? `${st.title}` : '夢川かなう 歌唱データベース';
    const x = $('#sv-share-x');
    if (x) x.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
    const line = $('#sv-share-line');
    if (line) line.href = `https://line.me/R/share?text=${encodeURIComponent(`${text}\n${url}`)}`;
    return url;
  };
  $('#sv-share-ts-check').addEventListener('change', rebuild);
  modal._rebuild = rebuild;

  $('#sv-share-url').addEventListener('focus', (e) => e.target.select());

  $('#sv-share-copy').addEventListener('click', async () => {
    const url = $('#sv-share-url')?.value;
    if (!url) return;
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; }
    catch (_) {
      try {
        const input = $('#sv-share-url');
        input.select();
        ok = document.execCommand('copy');
      } catch (_) {}
    }
    const btn = $('#sv-share-copy');
    if (btn) {
      btn.textContent = ok ? 'コピーできました' : 'コピーできません';
      btn.classList.add('copied');
      setTimeout(() => { btn.textContent = 'リンクをコピー'; btn.classList.remove('copied'); }, 1600);
    }
  });

  const nativeBtn = $('#sv-share-native');
  if (navigator.share && nativeBtn) {
    nativeBtn.hidden = false;
    nativeBtn.addEventListener('click', async () => {
      const st = modal._shareState;
      const url = $('#sv-share-url')?.value;
      if (!url) return;
      try { await navigator.share({ title: st?.title || '', url }); } catch (_) {}
    });
  }
}

/** 共有モーダルを開く */
function openShareModal() {
  const viewer = $('#stream-viewer');
  const stream = viewer?._currentStream;
  if (!stream?.url) return;
  const id = youtubeVideoId(stream.url);
  if (!id) return;
  initShareModal();
  const modal = $('#sv-share-modal');
  const t = getCurrentTime(readUrlState().t);
  modal._shareState = { id, t, title: stream.title || '' };

  const titleEl = $('#sv-share-video-title');
  if (titleEl) titleEl.textContent = stream.title || '(タイトルなし)';
  const tsRow = $('#sv-share-ts-row');
  const tsCheck = $('#sv-share-ts-check');
  const tsLabel = $('#sv-share-ts-label');
  if (tsRow) tsRow.hidden = t <= 5;
  if (tsCheck) tsCheck.checked = t > 5;
  if (tsLabel) tsLabel.textContent = fmtTs(t);

  modal._rebuild?.();
  modal.hidden = false;
}


  return { open: openShareModal };
}
