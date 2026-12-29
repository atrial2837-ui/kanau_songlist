import { onThemeChange, getResolvedTheme } from './theme.js';

const CHART_JS_URL = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js';
const charts = new Map();
let chartJsPromise = null;
let cssVars = {};

function ensureChartJs() {
  if (window.Chart) return Promise.resolve(window.Chart);
  if (chartJsPromise) return chartJsPromise;

  chartJsPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = CHART_JS_URL;
    script.async = true;
    script.onload = () => resolve(window.Chart);
    script.onerror = () => reject(new Error('Chart.js failed to load'));
    document.head.appendChild(script);
  });

  return chartJsPromise;
}

function readCssVars() {
  const cs = getComputedStyle(document.documentElement);
  cssVars = {
    ink: cs.getPropertyValue('--ink').trim(),
    inkSoft: cs.getPropertyValue('--ink-soft').trim(),
    inkMute: cs.getPropertyValue('--ink-mute').trim(),
    primary: cs.getPropertyValue('--primary').trim(),
    primaryStrong: cs.getPropertyValue('--primary-strong').trim(),
    primarySoft: cs.getPropertyValue('--primary-soft').trim(),
    accent: cs.getPropertyValue('--accent').trim(),
    accentStrong: cs.getPropertyValue('--accent-strong').trim(),
    border: cs.getPropertyValue('--border').trim(),
    borderSoft: cs.getPropertyValue('--border-soft').trim(),
    borderStrong: cs.getPropertyValue('--border-strong').trim(),
    surface: cs.getPropertyValue('--surface').trim(),
    gold: cs.getPropertyValue('--gold').trim(),
  };
}

export function getColors() {
  if (!cssVars.ink) readCssVars();
  return cssVars;
}

function defaults() {
  const c = getColors();
  return {
    // 描画時のアニメーションはしない。タブを開くたびに線が伸びる演出が入って
    // 表示完了が遅く感じるうえ、その間レイアウトが動いて見えるため。
    animation: false,
    animations: { colors: false, x: false, y: false },
    transitions: { active: { animation: { duration: 0 } }, resize: { animation: { duration: 0 } } },
    color: c.ink,
    borderColor: c.border,
    font: { family: '"Noto Sans JP", "Yu Gothic", "Meiryo", system-ui, sans-serif', size: 11 },
    plugins: {
      legend: {
        labels: { color: c.inkSoft, font: { size: 11 } },
      },
      tooltip: {
        backgroundColor: c.surface,
        titleColor: c.ink,
        bodyColor: c.ink,
        borderColor: c.borderStrong,
        borderWidth: 1,
        padding: 10,
        boxPadding: 4,
        cornerRadius: 8,
        titleFont: { size: 12, weight: '600' },
        bodyFont: { size: 11 },
      },
    },
    scales: {
      x: {
        ticks: { color: c.inkSoft, font: { size: 10 } },
        grid: { color: c.border, drawBorder: false },
      },
      y: {
        ticks: { color: c.inkSoft, font: { size: 10 } },
        grid: { color: c.border, drawBorder: false },
        beginAtZero: true,
      },
    },
  };
}

function deepMerge(a, b) {
  if (!b) return a;
  const out = Array.isArray(a) ? [...a] : { ...a };
  for (const k of Object.keys(b)) {
    if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) {
      out[k] = deepMerge(a && a[k] ? a[k] : {}, b[k]);
    } else {
      out[k] = b[k];
    }
  }
  return out;
}

/** 画面に近づくのを待っているグラフ。id → 監視を止める関数 */
const pendingCharts = new Map();

function cancelPending(id) {
  pendingCharts.get(id)?.();
  pendingCharts.delete(id);
}

/**
 * canvas が画面に近づいたら一度だけ run を呼ぶ。
 *
 * ダッシュボードには6つのグラフがあり、起動時にまとめて作ると Chart.js の実行と
 * 描画でメインスレッドが塞がる(TBT)。モバイルでは全部折りたたみの中で見えてもいない。
 * 折りたたみ中(display:none)は交差しないので、開いたときに初めて作られる。
 */
function whenNearViewport(id, run) {
  cancelPending(id);
  const canvas = document.getElementById(id);
  if (!canvas) return;
  if (typeof IntersectionObserver === 'undefined') { run(); return; }
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    cancelPending(id);
    run();
  }, { rootMargin: '300px 0px' });
  observer.observe(canvas.parentElement || canvas);
  pendingCharts.set(id, () => observer.disconnect());
}

export function createChart(id, type, data, options = {}, plugins = []) {
  whenNearViewport(id, () => drawChart(id, type, data, options, plugins));
  return null;
}

function drawChart(id, type, data, options, plugins) {
  const target = document.getElementById(id);
  ensureChartJs()
    .then((ChartCtor) => {
      const canvas = document.getElementById(id);
      // 読み込みを待つ間に描き直されていたら、新しい canvas 側の呼び出しに任せる
      if (!canvas || canvas !== target) return null;
      const ctx = canvas.getContext('2d');
      if (charts.has(id)) {
        charts.get(id).destroy();
      }
      const merged = deepMerge(defaults(), options);
      merged.responsive = true;
      merged.maintainAspectRatio = false;
      const chart = new ChartCtor(ctx, { type, data, options: merged, plugins });
      charts.set(id, chart);
      return chart;
    })
    .catch(() => {
      const canvas = document.getElementById(id);
      if (canvas) canvas.replaceWith(document.createTextNode('グラフを読み込めませんでした'));
    });
}

export function destroyAllCharts() {
  for (const id of [...pendingCharts.keys()]) cancelPending(id);
  for (const c of charts.values()) c.destroy();
  charts.clear();
}

/**
 * 全チャートのサイズを取り直す。
 * 折り畳みから開いた直後など、canvas が 0 幅で作られた場合の復帰用。
 */
export function resizeAllCharts() {
  for (const c of charts.values()) c.resize();
}

let rerenderHandler = null;
export function onRerenderNeeded(fn) { rerenderHandler = fn; }

onThemeChange(() => {
  readCssVars();
  if (rerenderHandler) rerenderHandler();
});

export function chartCanvas(id, opts = {}) {
  const cls = opts.class || '';
  return `<div class="chart-wrap ${cls}"><canvas id="${id}"></canvas></div>`;
}

// ─── ヘルパー関数 ─────────────────────────────────────────────────────────────

/**
 * 折れ線グラフを作成
 * @param {string} ctx - canvas 要素の ID
 * @param {string[]} labels - X軸ラベル
 * @param {number[]} data - データ
 * @param {string} label - データセットラベル
 */
export function createLineChart(ctx, labels, data, label) {
  return createChart(ctx, 'line', {
    labels,
    datasets: [{
      label,
      data,
      borderColor: getColors().primaryStrong,
      backgroundColor: getColors().primary + '33',
      tension: 0.3,
      fill: true,
      pointRadius: 3,
      borderWidth: 2,
    }],
  });
}

/**
 * ドーナツグラフを作成
 * @param {string} ctx - canvas 要素の ID
 * @param {string[]} labels - ラベル
 * @param {number[]} data - データ
 */
export function createDoughnutChart(ctx, labels, data) {
  const c = getColors();
  const colors = [c.primary, c.accent, c.gold, c.primaryStrong, c.accentStrong, '#6cc6ec', '#ff9eb5', '#f4c44a'];
  return createChart(ctx, 'doughnut', {
    labels,
    datasets: [{
      data,
      backgroundColor: labels.map((_, i) => colors[i % colors.length] + 'cc'),
      borderColor: labels.map((_, i) => colors[i % colors.length]),
      borderWidth: 1,
    }],
  }, {
    plugins: {
      legend: { position: 'right', labels: { color: c.inkSoft, font: { size: 10 }, padding: 8 } },
    },
  });
}

/**
 * 棒グラフを作成
 * @param {string} ctx - canvas 要素の ID
 * @param {string[]} labels - X軸ラベル
 * @param {number[]} data - データ
 * @param {string} label - データセットラベル
 */
export function createBarChart(ctx, labels, data, label) {
  const c = getColors();
  return createChart(ctx, 'bar', {
    labels,
    datasets: [{
      label,
      data,
      backgroundColor: c.primary + 'cc',
      borderColor: c.primaryStrong,
      borderWidth: 1,
      borderRadius: 6,
    }],
  });
}

/**
 * グラフを破棄
 * @param {string} id - canvas 要素の ID
 */
export function destroyChart(id) {
  cancelPending(id);
  if (charts.has(id)) {
    charts.get(id).destroy();
    charts.delete(id);
  }
}
