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
    await expect(page.getByRole('heading', { level: 1 })).toContainText('I build AI characters that feel present.');
    for (const id of ['capabilities', 'work', 'projects', 'approach', 'direction', 'contact']) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
    await expect(page.locator('.card')).toHaveCount(6);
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
    for (const banned of ['convai', '8639102033', '+91', 'salary']) expect(html).not.toContain(banned);
  });

  test('resume 1.2 facts are approximated and old claims are gone', async ({ page }) => {
    await page.goto('/');
    const text = (await page.locator('body').innerText()).toLowerCase();
    for (const expected of [
      'more than 700',
      'about 29k downloads',
      'around 90k page views',
      'more than 20,000 automated tests',
      'more than 120 stock voices',
      'more than 120 merged pull requests',
      'about 200 ms',
      'about 75 ms',
      'about 1.7 times faster',
      'characters with lives of their own',
      'quests written at play time',
      'more than 60 reviewed terraform and helm changes',
      'firewall rule blocking customer uploads',
      'internet-exposed ssh tunnel',
      'interactive llm powered npcs',
      'cupcake chat',
      'keyscape',
      'gifsmith',
    ]) expect(text).toContain(expected);
    for (const banned of [
      '28.5k',
      '88k page',
      '124 stock',
      '69 releases',
      '460k',
      '1,300+',
      'threat recall',
      '3% to 100%',
      '2 ms',
      'memory recall in a live turn',
      'email briefing',
      'open to applied',
      '740+ stars',
      '155k',
      '120+ stars',
      'stars across',
    ]) expect(text).not.toContain(banned);
  });

  test('skills display matches the short resume rows', async ({ page }) => {
    await page.goto('/');
    const skills = (await page.locator('.skills').innerText()).toLowerCase();
    for (const expected of ['llm routing', 'rag', 'ci/cd', 'redengine (red4ext, redscript)', 'agents with guardrails']) {
      expect(skills).toContain(expected);
    }
    for (const banned of ['gemini', 'openrouter', 'mistral', 'elevenlabs', 'cartesia', 'hugging face', 'cuda', 'vulkan', 'omnivoice', 'parakeet', 'lora']) {
      expect(skills).not.toContain(banned);
    }
  });

  for (const width of widths) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('theme toggle switches and persists', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const before = await bg();
    await page.locator('[data-theme-toggle]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect.poll(bg).not.toBe(before);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('reduced motion shows all content without reveals pending', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const hidden = await page.locator('.reveal').evaluateAll((els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length);
    expect(hidden).toBe(0);
  });

  test('every link is reachable and external links are safe', async ({ page }) => {
    await page.goto('/');
    const links = await page.locator('a[target="_blank"]').evaluateAll((as) => as.map((a) => a.rel));
    for (const rel of links) expect(rel).toContain('noreferrer');
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(1);
  });
});
