// マイリスト / 音楽プレイヤーのキューをビューワー内で順に再生する。
// 配信と動画を混在キューとして扱う。item: { kind: 'stream'|'mv', key, stream?, video? }
import { $, escapeHtml, fmtDate, youtubeVideoId } from '../utils.js';
import { icon } from '../icons.js';

const COLLAPSED_KEY = 'kanauViewerQueueCollapsed';
const REPEAT_KEY = 'kanauListRepeat';

/**
 * @param {{ openStreamViewer: (stream: object, resumeAt?: number) => void }} deps
 */
export function createListQueue({ openStreamViewer }) {
  let queue = null;       // { name, items, idx, repeat, collapsed }
  let navigating = false; // キュー内ナビゲーション中はキューを解除しない

  const start = (name, items, idx) => {
    queue = {
      name,
      items,
      idx: Math.max(0, Math.min(idx, items.length - 1)),
      repeat: localStorage.getItem(REPEAT_KEY) === '1',
      collapsed: localStorage.getItem(COLLAPSED_KEY) === '1',
    };
  };

  function openAt(idx, resumeAt = 0) {
    const item = queue?.items?.[idx];
    if (!item) return;
    queue.idx = idx;
    navigating = true;
    try {
      if (item.kind === 'mv') openStreamViewer({ ...item.video, isMv: true }, resumeAt);
      else openStreamViewer(item.stream, resumeAt);
    } finally {
      navigating = false;
    }
  }

  function playMyList(list) {
    if (!list?.items?.length) return;
    start(list.name || 'マイリスト', list.items, list.idx || 0);
    openAt(queue.idx);
  }

  function openMusicQueue(videos, idx = 0, resumeAt = 0) {
    const items = (videos || [])
      .filter(v => v?.url)
      .map((v, i) => {
        if (v._stream) return { kind: 'stream', key: v._stream.url || `stream:${i}`, stream: v._stream };
        return { kind: 'mv', key: `mv:${youtubeVideoId(v.url) || i}`, video: { ...v, isMv: true } };
      });
    if (!items.length) return false;
    start('音楽プレイヤーのキュー', items, idx);
    openAt(queue.idx, resumeAt);
    return true;
  }

  /** 再生が終わったとき、次のアイテムへ進む（リピート ON なら末尾から先頭へ）。キューが無ければ false */
  function advance() {
    if (!queue?.items?.length) return false;
    if (queue.idx < queue.items.length - 1) openAt(queue.idx + 1);
    else if (queue.repeat) openAt(0);
    return true;
  }

  /** キュー以外から別の動画が開かれたら、キューを解除する */
  function releaseUnlessNavigating() {
    if (!navigating) queue = null;
  }

  /** プレイヤー下に挿入するキューセクションの HTML（キュー非アクティブ時は空文字） */
  function sectionHtml() {
    const q = queue;
    if (!q?.items?.length) return '';
    const titleOf = (it) => (it?.kind === 'mv' ? (it.video?.title || '動画') : (it?.stream?.title || '配信'));
    return `
    <div class="sv-bp-section sv-queue-section${q.collapsed ? ' is-collapsed' : ''}">
      <div class="sv-bp-sh sv-queue-head">${icon('playlist')} ${escapeHtml(q.name)}
        <span class="sv-bp-sh-sub">（${q.idx + 1} / ${q.items.length}）</span>
        <span class="sv-queue-current">${escapeHtml(titleOf(q.items[q.idx]))}</span>
        <button class="sv-queue-toggle" type="button"
          data-svq-action="toggle" aria-expanded="${!q.collapsed}"
          title="${q.collapsed ? 'キューを開く' : 'キューを閉じる'}">${q.collapsed ? '開く' : '閉じる'}</button>
        <button class="sv-queue-repeat${q.repeat ? ' is-on' : ''}" type="button"
          data-svq-action="repeat" aria-pressed="${q.repeat}"
          title="リストリピート（ON: 最後まで再生したら先頭へ戻る）">${icon('repeat')} リピート</button>
      </div>
      <div class="sv-queue-list">
        ${q.items.map((it, i) => {
          // アイコンは SVG 文字列なので escapeHtml せず、テキスト部分だけエスケープする
          const metaIcon = it.kind === 'mv' ? icon('video') : icon('calendar');
          const metaText = it.kind === 'mv'
            ? '動画'
            : `${fmtDate(it.stream?.date)}　第${it.stream?.index}枠`;
          return `<button class="sv-queue-row${i === q.idx ? ' is-current' : ''}" type="button"
            data-svq-action="jump" data-svq-idx="${i}">
            <span class="sv-queue-num">${i + 1}</span>
            <span class="sv-queue-title">${escapeHtml(titleOf(it))}</span>
            <span class="sv-queue-meta">${metaIcon} ${escapeHtml(metaText)}</span>
          </button>`;
        }).join('')}
      </div>
    </div>`;
  }

  /** 描画後の後処理: 現在の行をリスト内スクロールで中央へ（ページはスクロールさせない） */
  function afterRender(el) {
    if (queue?.collapsed) return;
    const listEl = el?.querySelector?.('.sv-queue-list');
    const cur = listEl?.querySelector('.sv-queue-row.is-current');
    if (listEl && cur) listEl.scrollTop = Math.max(0, cur.offsetTop - listEl.clientHeight / 2);
  }

  /** キューセクション内クリックを処理。処理した場合 true を返す */
  function handleClick(e) {
    const btn = e.target.closest('[data-svq-action]');
    if (!btn || !queue) return false;
    if (btn.dataset.svqAction === 'jump') {
      const i = parseInt(btn.dataset.svqIdx, 10);
      if (!Number.isNaN(i) && i !== queue.idx) openAt(i);
      return true;
    }
    if (btn.dataset.svqAction === 'repeat') {
      queue.repeat = !queue.repeat;
      try { localStorage.setItem(REPEAT_KEY, queue.repeat ? '1' : '0'); } catch (_) {}
      btn.classList.toggle('is-on', queue.repeat);
      btn.setAttribute('aria-pressed', String(queue.repeat));
      return true;
    }
    if (btn.dataset.svqAction === 'toggle') {
      queue.collapsed = !queue.collapsed;
      try { localStorage.setItem(COLLAPSED_KEY, queue.collapsed ? '1' : '0'); } catch (_) {}
      const section = btn.closest('.sv-queue-section');
      if (section) section.outerHTML = sectionHtml();
      afterRender($('#sv-below-player'));
      return true;
    }
    return false;
  }

  return {
    playMyList,
    openMusicQueue,
    openAt,
    advance,
    releaseUnlessNavigating,
    sectionHtml,
    afterRender,
    handleClick,
    get current() { return queue; },
  };
}
