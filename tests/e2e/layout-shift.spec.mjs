// 初回描画のレイアウトシフト(CLS)と、グラフの遅延読み込みの回帰テスト。
//
// index.html のインラインCSSは手書きなので、components.css や main.js 側だけ変えると
// 「最初の描画」と「CSS/JS 到着後」の形が食い違い、本文が動く。手元では一瞬で
// 読み込まれて気づけないため、CSS と JS をわざと遅らせて測る。
import { test, expect } from '@playwright/test';

const CHART_CDN = '**/npm/chart.js@*/**';
const CHART_STUB = `window.Chart = class {
  constructor() { window.__charts = (window.__charts || 0) + 1; }
  destroy() {} resize() {}
};`;

const later = (ms) => async (route) => {
  await new Promise((resolve) => setTimeout(resolve, ms));
  await route.continue().catch(() => {});
};

async function stubCharts(page) {
  const requests = [];
  await page.route(CHART_CDN, (route) => {
    requests.push(route.request().url());
    return route.fulfill({ contentType: 'text/javascript', body: CHART_STUB });
  });
  return requests;
}

async function measureCls(page) {
  await stubCharts(page);
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.route(/\/dist\/[^/]+\.css/, later(300));
  await page.route(/\/dist\/[^/]+\.js/, later(600));
  await page.goto('/');
  await expect(page.locator('#dashboard-grid')).toBeVisible();
  await page.waitForTimeout(800);
  return page.evaluate(() => window.__cls);
}

for (const [name, viewport] of [
  ['デスクトップ', { width: 1350, height: 940 }],
  ['幅の狭いデスクトップ', { width: 1100, height: 800 }],
  ['モバイル', { width: 412, height: 823 }],
]) {
  test(`初回表示で本文が動かない（${name}）`, async ({ page }) => {
    await page.setViewportSize(viewport);
    expect(await measureCls(page)).toBeLessThan(0.03);
  });
}

test('サイドバーの展開を選んだ人でも本文が動かず、選択が保たれる', async ({ page }) => {
  await page.setViewportSize({ width: 1350, height: 940 });
  await page.addInitScript(() => {
    localStorage.setItem('kanau-sidebar-collapsed-v2', '1');
    localStorage.setItem('kanau-sidebar-collapsed', '0');
  });
  expect(await measureCls(page)).toBeLessThan(0.03);
  await expect(page.locator('body')).not.toHaveClass(/sidebar-collapsed/);
});

test('折りたたまれたグラフは開くまで読み込まず、開けば描かれる', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 823 });
  const requests = await stubCharts(page);
  await page.goto('/');
  await expect(page.locator('#dashboard-grid')).toBeVisible();
  await page.waitForTimeout(500);
  expect(requests).toHaveLength(0);

  await page.locator('.dashboard-monthly-card [data-collapse-toggle]').click();
  await expect.poll(() => page.evaluate(() => window.__charts || 0)).toBeGreaterThan(0);
  expect(requests).toHaveLength(1);
});
