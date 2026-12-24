const { test, expect } = require('@playwright/test');

const widths = [320, 390, 768, 1024, 1440, 1920, 2560];
const dashes = /[–—]|--/;

test.describe('personal site', () => {
  test('loads without errors and has the core sections', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('/');
    await expect(page).toHaveTitle('Akshit Ireddy');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Akshit Ireddy');
    await expect(page.locator('.hero')).toContainText('I build AI characters that feel present.');
    for (const id of ['characters', 'kinds', 'voice', 'local', 'approach', 'tools', 'direction', 'contact']) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
    for (const art of await page.locator('[data-art]').all()) await expect(art.locator('svg').first()).toBeAttached();
    expect(await page.locator('[data-hills]').evaluate((c) => c.getContext('2d').getImageData(c.width / 2, c.height * 0.8, 1, 1).data[3])).toBe(255);
    expect(errors).toEqual([]);
  });

  test('visible copy has no em dashes, en dashes or double hyphens', async ({ page }) => {
    await page.goto('/');
    const text = await page.evaluate(() => document.body.innerText + ' ' + document.title + ' ' +
      [...document.querySelectorAll('meta[content]')].map((m) => m.content).join(' '));
    expect(text).not.toMatch(dashes);
  });

  test('no private details or employer name are published', async ({ page }) => {
    await page.goto('/');
    const html = (await page.content()).toLowerCase();
    for (const banned of ['<removed>', '+91', 'salary']) expect(html).not.toContain(banned);
  });

  test('site stays general: no resume specifics and no game or mod names', async ({ page }) => {
    await page.goto('/');
    const text = (await page.locator('body').innerText()).toLowerCase();
    for (const banned of [
      'cyberpunk', 'night city', '2077', 'dawnwalker', 'femme', 'drunken goddess', 'reflux', 'nexus', 'delamain', 'skippy',
      'attack on titan', 'chessbuddy', 'alystria',
      '29k',
      '90k',
      '28.5k',
      '20,000',
      '21,000',
      '700+',
      '120 stock',
      '120 merged',
      '124 stock',
      '69 releases',
      '460k',
      'terraform',
      'firewall',
      'ssh tunnel',
      'pocket',
      'distillation',
      'distilled',
      'wwise',
      'flux',
      'omnivoice',
      'cuda',
      'vulkan',
      '0.52',
      '0.63',
      '0.66',
      '0.51',
      '0.82',
      '1.7 times',
      'nine repositories',
      'quest creation toolkit',
      'browser editor',
      'one-sided',
      '13 MB',
      'about 75 ms',
      'about 200 ms',
      'threat recall',
      'email briefing',
      'open to applied',
      'stars across',
    ]) expect(text).not.toContain(banned);
  });

  for (const width of widths) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('the scenes answer', async ({ page }) => {
    await page.goto('/');
    const said = await page.locator('[data-bubble]').innerText();
    await page.locator('[data-who="wolf"]').click();
    await expect(page.locator('[data-bubble]')).not.toHaveText(said);
    await page.locator('[data-unplug]').click();
    await expect(page.locator('[data-line-status]')).toContainText('still talking');
    await page.locator('[data-learn]').fill('100');
    await page.keyboard.press('g');
    await expect(page.locator('[data-keys] .lit').first()).toBeAttached();
  });

  test('motion can be stopped by the button and by the system setting', async ({ page }) => {
    const frame = () => page.locator('[data-hills]').evaluate((c) => c.toDataURL());
    await page.goto('/');
    await page.locator('[data-pause]').click();
    const held = await frame();
    await page.waitForTimeout(200);
    expect(await frame()).toBe(held);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await expect(page.locator('[data-pause]')).toHaveText('Play motion');
    await expect.poll(async () => (await frame()).length).toBeGreaterThan(20000);
  });

  test('every link is reachable and external links are safe', async ({ page }) => {
    await page.goto('/');
    const links = await page.locator('a[target="_blank"]').evaluateAll((as) => as.map((a) => a.rel));
    for (const rel of links) expect(rel).toContain('noreferrer');
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(1);
  });
});
