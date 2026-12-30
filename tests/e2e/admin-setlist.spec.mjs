// 管理画面のセトリ編集で、登録済みの曲を検索して選べること。API は偽物に差し替える。
import { test, expect } from '@playwright/test';

const song = (title, artist, count) => ({ title, artist, count, key: `${title}__${artist}`.toLowerCase(), genre: 'J-POP', displayKey: '原キー' });

test.beforeEach(async ({ page }) => {
  await page.route('**/data/songs.json', (route) => route.fulfill({ json: { generatedAt: '2026-01-01', channels: {
    new: [song('カブトムシ', 'aiko', 30), song('プロポーズ', 'なとり', 25), song('プロポーズ', '内緒のピアス', 3)], old: [],
  } } }));
  await page.route('**/api/admin/**', (route) => {
    const url = route.request().url();
    if (url.includes('songs/search')) return route.fulfill({ json: { songs: decodeURIComponent(url).includes('未反映') ? [{ title: '未反映の新曲', artist: '夢川かなう' }] : [] } });
    if (/streams\/7\/songs/.test(url)) return route.fulfill({ json: { stream: { id: 7, source_index: 7, streamed_on: '2026-01-01', title: '枠', url: '' }, songsText: 'カブトムシ / aiko\nデータ未反映の曲 / 誰か' } });
    if (/streams\/7\/setlist/.test(url)) { page.saved = route.request().postDataJSON(); return route.fulfill({ json: { count: 3 } }); }
    if (/streams\?/.test(url)) return route.fulfill({ json: { streams: [{ id: 7, source_index: 7, streamed_on: '2026-01-01', title: '枠', song_count: 2 }] } });
    return route.fulfill({ json: {} });
  });
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto('/admin.html');
  await expect(page.locator('#issue-count')).not.toHaveText('—');
  await page.locator('#load-streams-btn').click();
  await expect(page.locator('#edit-stream option')).toHaveCount(1);
  await page.locator('#edit-open-btn').click();
  await expect(page.locator('[data-setlist-row]')).toHaveCount(2);
  await page.locator('#add-setlist-row-btn').click();
});

const title = (page) => page.locator('[data-setlist-field="title"][data-setlist-index="2"]');
const artist = (page) => page.locator('[data-setlist-field="artist"][data-setlist-index="2"]');
const options = (page) => page.locator('#song-picker [role="option"]');

test('ひらがなで打っても見つかり、選ぶと登録済みの表記で入って保存される', async ({ page }) => {
  await title(page).pressSequentially('かぶと');
  await expect(options(page)).toHaveCount(1);
  await options(page).first().click();
  await expect(title(page)).toHaveValue('カブトムシ');
  await expect(artist(page)).toHaveValue('aiko');
  await expect(page.locator('#song-picker')).toHaveCount(0);

  await page.locator('#save-setlist-btn').click();
  await expect.poll(() => page.saved?.songsText.split('\n')[2]).toBe('カブトムシ / aiko');
});

test('キーボードだけで選べ、Escで閉じる', async ({ page }) => {
  await title(page).pressSequentially('プロポーズ');
  await expect(options(page)).toHaveCount(2);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(options(page).nth(1)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(artist(page)).toHaveValue('内緒のピアス');

  await title(page).fill('プロ');
  await expect(options(page)).toHaveCount(2);
  await page.keyboard.press('Escape');
  await expect(page.locator('#song-picker')).toHaveCount(0);
});

test('一致する曲が無い行だけに「新規」が付く', async ({ page }) => {
  const mark = (i) => page.locator(`[data-setlist-new="${i}"]`);
  await expect(mark(0)).toBeHidden();
  await expect(mark(1)).toBeHidden(); // D1 から読んだ曲は公開データに無くても新規扱いしない
  await title(page).fill('かぶとむし');
  await expect(mark(2)).toBeVisible();
  await title(page).fill('カブトムシ');
  await artist(page).fill('aiko');
  await expect(mark(2)).toBeHidden();
});

test('公開データにまだ無い曲も、D1 から探して候補に出る', async ({ page }) => {
  await title(page).pressSequentially('未反映');
  await expect(options(page).filter({ hasText: '未反映の新曲' })).toBeVisible();
});
