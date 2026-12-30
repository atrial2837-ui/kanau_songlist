// 非公開になった歌枠の表示。印が出ることと、どの画面からも動画へ行けないことを確かめる。
import { test, expect } from '@playwright/test';
import { openApp, setupFakeYouTube } from './helpers.mjs';

let target; // { id, song }

test.beforeEach(async ({ page }) => {
  await setupFakeYouTube(page);
  await page.route('**/data/streams.json', async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    // 実データの公開状態に左右されないよう、最新の1枠だけを非公開にする
    for (const list of Object.values(data.channels)) for (const s of list) delete s.unavailable;
    const newest = [...data.channels.new].sort((a, b) => b.date.localeCompare(a.date))[0];
    newest.unavailable = true;
    target = { id: newest.url.match(/([\w-]{11})(?:[?&]|$)/)[1], key: newest.songs[0].key, index: newest.index };
    await route.fulfill({ response, json: data });
  });
});

const expectNoLink = async (page) => {
  await expect(page.locator(`a[href*="${target.id}"], img[src*="${target.id}"]`)).toHaveCount(0);
};

test('ダッシュボードとタイムラインに印が出て、リンクは出ない', async ({ page }) => {
  await openApp(page);
  await expect(page.locator('.dashboard-recent-card .unavailable-badge')).toHaveCount(1);
  await expectNoLink(page);

  await page.locator('#tab-timeline').click();
  const item = page.locator('.timeline-item').first();
  await expect(item.locator('.unavailable-badge')).toHaveText('非公開');
  await expect(item.locator('.watch-open-link')).toHaveCount(0);
  await expect(item.locator('.setlist-item').first()).toBeAttached(); // セトリは引き続き見られる
  await expectNoLink(page);
});

test('曲詳細でも印が出て、リンクは出ない', async ({ page }) => {
  await openApp(page);
  await page.locator('#tab-timeline').click();
  await page.locator('.timeline-item').first().locator('summary .timeline-chevron').click();
  await page.locator('.timeline-item').first().locator('.setlist-title').first().click();
  await expect(page.locator('#song-modal .unavailable-badge')).toHaveCount(1);
  await expectNoLink(page);
});

test('共有リンクで開いても再生せず、非公開と知らせる', async ({ page }) => {
  const messages = [];
  page.on('dialog', (dialog) => { messages.push(dialog.message()); dialog.accept(); });
  await page.goto('/');
  await page.waitForSelector('#loading', { state: 'hidden' });
  await page.goto(`/?v=${target.id}`);
  await expect.poll(() => messages.length).toBe(1);
  expect(messages[0]).toContain('非公開');
  await expect(page.locator('#stream-viewer')).toBeHidden();
  await expect(page.locator('#dashboard-grid')).toBeVisible();
});

test('視聴履歴に残っていても開けない', async ({ page }) => {
  await openApp(page);
  await page.evaluate((id) => localStorage.setItem('kanau-watch-history-v1', JSON.stringify([
    { url: `https://www.youtube.com/live/${id}`, title: '見ていた枠', t: 60, updatedAt: Date.now() },
  ])), target.id);
  await openApp(page);
  const item = page.locator('.dashboard-resume-item').first();
  await expect(item).toBeDisabled();
  await expect(item.locator('.unavailable-badge')).toBeVisible();
  await expectNoLink(page);
});
