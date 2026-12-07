// Real interaction checks for the v2 matrix. V1 is verified separately by
// verify-legacy.mjs. Playwright is a developer tool, not an app dependency.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
let localServer;
if (!process.env.SITE_URL) ({ server: localServer } = await import('./serve.mjs'));
const base = process.env.SITE_URL || 'http://127.0.0.1:4173/';
const out = process.env.BROWSER_RESULTS_DIR || 'test-results/refactor';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const page = await context.newPage();
const errors = [];
const failed = [];
const results = [];
function watch(target) {
  target.on('pageerror', (error) => errors.push(error.message));
  target.on('requestfailed', (request) => failed.push({ url: request.url(), error: request.failure()?.errorText }));
}
watch(page);
const check = async (name, fn) => { await fn(); results.push(name); console.log(`PASS ${name}`); };
const enterYear = async (year) => { await page.locator('#year-input').fill(String(year)); await page.locator('#year-input').press('Enter'); };
const pair = () => page.locator('#result-name').textContent();
const year = () => page.locator('#year-input').inputValue();
const connect = async (s, b) => { await page.locator(`#stem-${s}`).click(); await page.locator(`#branch-${b}`).click(); };
async function drag(targetPage, s, b) {
  const a = await targetPage.locator(`#stem-${s}`).boundingBox();
  const z = await targetPage.locator(`#branch-${b}`).boundingBox();
  await targetPage.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await targetPage.mouse.down();
  await targetPage.mouse.move(a.x + a.width / 2, z.y + z.height / 2, { steps: 8 });
  await targetPage.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 8 });
  await targetPage.mouse.up();
}
try {
  await page.goto(new URL('?year=2026', base).href, { waitUntil: 'networkidle' });
  await check('60 reachable cells, 120 positions, five distinct pastel connections', async () => {
    assert.equal(await page.locator('.stem-node').count(), 10);
    assert.equal(await page.locator('.branch-node').count(), 12);
    assert.equal(await page.locator('.pair-cell').count(), 60);
    assert.equal(await page.locator('.empty-cell').count(), 60);
    assert.equal(await pair(), '병오');
    assert.equal(await page.locator('.connection-line').count(), 5);
    assert.equal(await page.locator('.connection-line.is-current').getAttribute('data-index'), '42');
    assert.equal(await page.locator('.connection-line').evaluateAll((nodes) => new Set(nodes.map((node) => node.getAttribute('stroke'))).size), 5);
    assert.equal(await page.locator('.pair-cell[aria-pressed="true"]').count(), 1);
  });
  await check('one year moves both axes, 12 preserves animal, 60 preserves pair', async () => {
    await enterYear(1984); assert.equal(await pair(), '갑자');
    await page.locator('#next-year').click(); assert.equal(await pair(), '을축');
    await page.locator('#previous-year').click();
    await page.locator('#jump-12').click(); assert.equal(await year(), '1996'); assert.equal(await pair(), '병자');
    assert.equal(await page.locator('#result-animal').textContent(), '쥐');
    await page.locator('#jump-60').click(); assert.equal(await year(), '2056'); assert.equal(await pair(), '병자');
    await enterYear(2043); assert.equal(await pair(), '계해');
    await page.locator('#next-year').click(); assert.equal(await pair(), '갑자');
  });
  await check('invalid and partial input preserves model; bounds prevent overshoot', async () => {
    await enterYear(2101); assert.equal(await pair(), '갑자');
    assert.equal(await page.locator('#year-input').getAttribute('aria-invalid'), 'true');
    await page.locator('#year-input').press('Escape'); assert.equal(await year(), '2044');
    await enterYear(''); assert.equal(await pair(), '갑자');
    await enterYear(1900); assert.equal(await page.locator('#previous-year').isDisabled(), true);
    await enterYear(2100); assert.equal(await page.locator('#next-year').isDisabled(), true);
    assert.equal(await page.locator('#jump-12').isDisabled(), true);
    assert.equal(await page.locator('#jump-60').isDisabled(), true);
    await page.locator('#year-range').focus(); await page.locator('#year-range').press('Home'); assert.equal(await year(), '1900');
    await page.locator('#year-range').press('End'); assert.equal(await year(), '2100');
  });
  await check('matrix selection and directional keyboard movement remain valid', async () => {
    await enterYear(2026);
    await page.locator('#pair-0').click(); assert.equal(await pair(), '갑자');
    await page.locator('#pair-0').press('ArrowRight'); assert.equal(await pair(), '병자');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'pair-12');
    await page.locator('#pair-12').press('ArrowDown'); assert.equal(await pair(), '병인');
    await page.locator('#pair-2').press('End'); assert.equal(await pair(), '임인');
    assert.equal(await page.locator('.pair-cell[tabindex="0"]').count(), 1);
  });
  await check('free connections reject impossible pairs and recover without reload', async () => {
    await enterYear(2026);
    await connect(0, 1); assert.equal(await pair(), '병오');
    assert.match(await page.locator('#status-line').textContent(), /없는 짝/);
    await page.locator('#branch-0').click(); assert.equal(await pair(), '갑자');
    await connect(1, 1); assert.equal(await pair(), '을축');
    await page.locator('#branch-6').click(); assert.equal(await page.locator('#result-animal').textContent(), '말');
  });
  await check('mouse drag physically connects a stem to the selected animal', async () => {
    await enterYear(1984); await drag(page, 2, 6);
    assert.equal(await pair(), '병오'); assert.equal(await year(), '2026');
    assert.equal(await page.locator('#drag-path').getAttribute('d'), null);
  });
  await check('five practice tasks: keyboard, hints, mistakes, drag, completion', async () => {
    await page.locator('#practice-tab').click();
    assert.equal(await page.locator('#target-name').textContent(), '갑자');
    assert.ok(await page.locator('#guide-path').getAttribute('d'));
    await page.locator('#stem-0').focus(); await page.locator('#stem-0').press('Enter');
    await page.locator('#branch-0').focus(); await page.locator('#branch-0').press('Enter');
    assert.equal(await page.locator('.pair-cell.is-complete').count(), 1);
    await page.locator('#practice-next').click(); assert.equal(await page.locator('#target-name').textContent(), '을축');
    await connect(1, 1); await page.locator('#practice-next').click();
    assert.equal(await page.locator('#target-name').textContent(), '병오');
    assert.equal(await page.locator('#guide-path').getAttribute('d'), null);
    await page.locator('#hint-toggle').click(); assert.ok(await page.locator('#guide-path').getAttribute('d'));
    await connect(0, 6); assert.equal(await page.locator('.pair-cell.is-complete').count(), 2);
    assert.match(await page.locator('#status-line').textContent(), /이번에는 병오/);
    await drag(page, 2, 6); assert.equal(await page.locator('.pair-cell.is-complete').count(), 3);
    await page.locator('#practice-next').click(); assert.equal(await page.locator('#target-name').textContent(), '무술');
    await page.locator('#stem-4').focus(); await page.locator('#stem-4').press('Enter');
    await page.locator('#branch-10').click(); await page.locator('#practice-next').click();
    assert.equal(await page.locator('#target-name').textContent(), '계해');
    await connect(9, 11);
    assert.equal(await page.locator('.pair-cell.is-complete').count(), 5);
    assert.equal(await page.locator('#target-name').textContent(), '5개');
    await page.locator('#practice-next').click(); assert.equal(await page.locator('#explore-tab').getAttribute('aria-selected'), 'true');
    await page.locator('#practice-tab').click(); await page.locator('#practice-reset').click();
    assert.equal(await page.locator('.pair-cell.is-complete').count(), 0);
    assert.equal(await page.locator('#target-name').textContent(), '갑자');
  });
  await check('action-driven overlay advances only on correct controls and restores focus', async () => {
    await page.locator('#guide-open').click();
    assert.equal(await page.locator('#guide-count').textContent(), '1 / 4');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'stem-0');
    await page.locator('#stem-0').press('Enter');
    assert.equal(await page.locator('#guide-count').textContent(), '2 / 4');
    await page.locator('#branch-0').press('Enter');
    assert.equal(await page.locator('#guide-count').textContent(), '3 / 4');
    assert.equal(await year(), '1984');
    await page.locator('#next-year').press('Enter');
    assert.equal(await page.locator('#guide-count').textContent(), '4 / 4');
    await page.locator('#jump-60').press('Enter');
    assert.equal(await page.locator('#guide-overlay').isHidden(), true);
    assert.equal(await year(), '2045'); assert.equal(await pair(), '을축');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'guide-open');
    await page.locator('#guide-open').click(); await page.keyboard.press('Escape');
    assert.equal(await page.locator('#guide-overlay').isHidden(), true);
  });
  await check('extra interaction during a tour cannot produce a false calendar explanation', async () => {
    await page.locator('#guide-open').click(); await page.locator('#stem-0').click(); await page.locator('#branch-0').click();
    await page.locator('#next-year').click(); await page.locator('#next-year').click();
    await page.locator('#jump-60').click();
    assert.equal(await pair(), '병인');
    assert.match(await page.locator('#status-line').textContent(), /병인/);
    assert.doesNotMatch(await page.locator('#status-line').textContent(), /을축/);
  });
  await check('320, 390, 768, 1440 layouts have aligned lines and no horizontal overflow', async () => {
    await enterYear(2026);
    for (const [width, height] of [[320, 780], [390, 844], [768, 1024], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(100);
      const metrics = await page.evaluate(() => {
        const matrix = document.querySelector('#matrix').getBoundingClientRect();
        const node = document.querySelector('#stem-2').getBoundingClientRect();
        const path = document.querySelector('.connection-line.is-current');
        const start = path.getPointAtLength(0);
        return { width: document.documentElement.scrollWidth, startX: start.x, expectedX: node.left - matrix.left + node.width / 2, height: document.documentElement.scrollHeight };
      });
      assert.ok(metrics.width <= width + 1, `${width}: overflow ${metrics.width}`);
      assert.ok(Math.abs(metrics.startX - metrics.expectedX) < 1, `${width}: line endpoint drift`);
      await page.screenshot({ path: join(out, `matrix-${width}.png`), fullPage: true });
      if (width === 1440) console.log(`Desktop document height: ${metrics.height}px at ${height}px viewport`);
    }
  });
  await check('real mobile touch drag and the nonblocking guided overlay', async () => {
    const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    const mobile = await mobileContext.newPage(); watch(mobile);
    await mobile.goto(new URL('?year=1984', base).href, { waitUntil: 'networkidle' });
    const cdp = await mobileContext.newCDPSession(mobile);
    async function touchDrag(s, b) {
      const a = await mobile.locator(`#stem-${s}`).boundingBox(); const z = await mobile.locator(`#branch-${b}`).boundingBox();
      const start = { x: a.x + a.width / 2, y: a.y + a.height / 2 };
      const end = { x: z.x + z.width / 2, y: z.y + z.height / 2 };
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...start, id: 1 }] });
      for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: start.x + (end.x - start.x) * i / 8, y: start.y + (end.y - start.y) * i / 8, id: 1 }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    await touchDrag(2, 6); assert.equal(await mobile.locator('#result-name').textContent(), '병오');
    // Chromium suppresses a synthetic click immediately after a CDP drag.
    // Separate deliberate gestures, and assert the overlay really opened.
    await mobile.waitForTimeout(600);
    await mobile.locator('#guide-open').tap();
    await mobile.waitForSelector('#guide-overlay:not([hidden])');
    await mobile.screenshot({ path: join(out, 'mobile-guide.png'), fullPage: true });
    await touchDrag(0, 0);
    assert.equal(await mobile.locator('#guide-count').textContent(), '3 / 4');
    await mobile.waitForTimeout(600);
    await mobile.locator('#next-year').tap(); await mobile.locator('#jump-60').tap();
    assert.equal(await mobile.locator('#guide-overlay').isHidden(), true);
    assert.equal(await mobile.locator('#result-name').textContent(), '을축');
    await mobile.locator('#practice-tab').tap(); await mobile.locator('#practice-reset').tap();
    await mobile.screenshot({ path: join(out, 'mobile-practice.png'), fullPage: true });
    await mobileContext.close();
  });
  await check('official references, calendar boundary, dialog keyboard dismissal', async () => {
    await page.locator('#sources-open').click();
    assert.equal(await page.locator('#sources').evaluate((dialog) => dialog.open), true);
    assert.equal(await page.locator('.source-link').count(), 10);
    assert.match(await page.locator('.source-basics').textContent(), /설·입춘/);
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'sources-open');
    assert.equal(await page.locator('#motion-toggle').getAttribute('aria-pressed'), 'true');
  });
  await check('legacy navigation preserves the original app and can return to v2', async () => {
    await page.locator('.legacy-link').click();
    await page.waitForSelector('#time-wheel');
    assert.match(page.url(), /\/legacy\//);
    assert.equal(await page.locator('#center-ko').textContent(), '병오');
    await page.getByRole('link', { name: '새 버전 보기' }).click();
    await page.waitForSelector('#matrix');
  });
  await check('no JavaScript still provides an explanation and official source', async () => {
    const plain = await browser.newContext({ javaScriptEnabled: false });
    const plainPage = await plain.newPage();
    await plainPage.goto(base);
    assert.match(await plainPage.locator('noscript').textContent(), /60칸 뒤/);
    assert.equal(await plainPage.locator('noscript a[href*="encykorea.aks.ac.kr"]').count(), 1);
    await plain.close();
  });
  assert.deepEqual(errors, [], 'Browser runtime errors');
  assert.deepEqual(failed, [], 'Failed resource requests');
  await writeFile(join(out, 'verification.json'), JSON.stringify({ checkedAt: new Date().toISOString(), base, passed: results.length, results, errors, failed }, null, 2) + '\n');
  console.log(`PASS ${results.length} browser scenarios; zero runtime errors; zero failed requests.`);
} finally {
  await context.close(); await browser.close(); localServer?.close();
}
