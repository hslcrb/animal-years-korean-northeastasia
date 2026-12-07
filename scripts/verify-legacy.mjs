// Preserved v1 browser regression checks for /legacy/.
// Snapshot: 9e3aee0e3263b5e927fc40b4b88a89a2ac98df49.
// Optional browser regression checks. Install Playwright separately, or set
// PLAYWRIGHT_MODULE_PATH and CHROMIUM_PATH for an existing test environment.
// SITE_URL points the same checks at a deployed site. No production state is changed.
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
let localServer;
if (!process.env.SITE_URL) ({ server: localServer } = await import('./serve.mjs'));
const base = new URL('/legacy/', process.env.SITE_URL || 'http://127.0.0.1:4173/').href;
const out = process.env.BROWSER_RESULTS_DIR || 'test-results/legacy';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 1080 }, reducedMotion: 'reduce', acceptDownloads: true });
const page = await context.newPage();
const errors = [];
const failed = [];
const results = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('requestfailed', (request) => failed.push({ url: request.url(), error: request.failure()?.errorText }));
const check = async (name, fn) => { await fn(); results.push(name); console.log(`PASS ${name}`); };
const year = () => page.locator('#year-input').inputValue();
const enterYear = async (value) => { await page.locator('#year-input').fill(String(value)); await page.locator('#year-input').press('Enter'); };

try {
  await page.goto(new URL('?year=2026', base).href, { waitUntil: 'networkidle' });
  await check('initial year, complete tables, and official references', async () => {
    assert.equal(await page.locator('#center-ko').textContent(), '병오');
    assert.equal(await page.locator('#zodiac-gallery button').count(), 12);
    assert.equal(await page.locator('#sixty-grid button').count(), 60);
    assert.equal(await page.locator('.source-row').count(), 10);
    assert.equal(await page.locator('#play-toggle').getAttribute('aria-pressed'), 'false');
    assert.equal(await page.locator('#motion-toggle').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.evaluate(() => document.fonts.check('16px "Pretendard GOV Variable"', '천간甲子2026')), true);
  });
  await check('annual labels and 12/60-year jumps', async () => {
    await enterYear(1984);
    assert.equal(await page.locator('#center-ko').textContent(), '갑자');
    await page.locator('[data-step="1"]').click();
    assert.equal(await page.locator('#center-ko').textContent(), '을축');
    await page.locator('[data-step="12"]').click();
    assert.equal(await year(), '1997');
    assert.equal(await page.locator('#reading-animal').textContent(), '소');
    const name = await page.locator('#center-ko').textContent();
    await page.locator('[data-step="60"]').click();
    assert.equal(await year(), '2057');
    assert.equal(await page.locator('#center-ko').textContent(), name);
  });
  await check('input errors preserve state and recover', async () => {
    await enterYear(2101);
    assert.equal(await page.locator('#year-input').getAttribute('aria-invalid'), 'true');
    assert.equal(await page.locator('#center-year').textContent(), '2057');
    await enterYear('');
    assert.equal(await page.locator('#year-input').getAttribute('aria-invalid'), 'true');
    await enterYear(2008);
    assert.equal(await page.locator('#center-ko').textContent(), '무자');
    assert.equal(await page.locator('#year-input').getAttribute('aria-invalid'), null);
  });
  await check('keyboard and range provide full non-drag control', async () => {
    await enterYear(2026);
    await page.locator('#time-wheel').focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await year(), '2027');
    assert.equal(await page.locator('#center-ko').textContent(), '정미');
    await page.keyboard.press('PageUp');
    assert.equal(await year(), '2039');
    await page.keyboard.press('Home');
    assert.equal(await year(), '1900');
    assert.equal(await page.locator('[data-step="-1"]').isDisabled(), true);
    await page.keyboard.press('End');
    assert.equal(await year(), '2100');
    assert.equal(await page.locator('[data-step="1"]').isDisabled(), true);
    await page.locator('#year-range').evaluate((input) => { input.value = '2026'; input.dispatchEvent(new Event('input', { bubbles: true })); });
    assert.equal(await year(), '2026');
  });
  await check('pointer drag changes the year', async () => {
    await page.locator('#time-wheel').scrollIntoViewIfNeeded();
    const box = await page.locator('#time-wheel').boundingBox();
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2, radius = box.width * .43;
    await page.mouse.move(cx, cy - radius);
    await page.mouse.down();
    for (let step = 1; step <= 8; step++) {
      const angle = -Math.PI / 2 + step * Math.PI / 80;
      await page.mouse.move(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    }
    await page.mouse.up();
    assert.equal(await year(), '2023');
  });
  await check('10/12/60-step experiment and impossible pair', async () => {
    await page.locator('[data-lab-step="10"]').click();
    assert.match(await page.locator('#lab-pair').textContent(), /갑술/);
    await page.locator('[data-lab-step="12"]').click();
    assert.match(await page.locator('#lab-pair').textContent(), /병자/);
    await page.locator('[data-lab-step="60"]').click();
    assert.match(await page.locator('#lab-pair').textContent(), /갑자/);
    assert.equal(await page.locator('#stem-laps').textContent(), '6');
    assert.equal(await page.locator('#branch-laps').textContent(), '5');
    await page.locator('#lab-reset').click();
    await page.locator('.pair-experiment summary').click();
    assert.match(await page.locator('#pair-result').textContent(), /만나지 않아요/);
    await page.locator('#pair-branch').selectOption('0');
    assert.match(await page.locator('#pair-result').textContent(), /1번째/);
  });
  await check('cultural variants and independent Korean annual labels', async () => {
    await page.locator('[data-culture="japan"]').click();
    assert.match(await page.locator('#animal-detail').textContent(), /멧돼지/);
    await page.locator('[data-culture="vietnam"]').click();
    assert.match(await page.locator('#animal-detail').textContent(), /고양이/);
    await page.locator('[data-culture="korea"]').click();
    assert.match(await page.locator('#animal-detail').textContent(), /토끼/);
    await page.locator('[data-animal="6"]').click();
    await page.locator('#find-animal-year').click();
    assert.equal(await page.locator('#reading-animal').textContent(), '말');
  });
  await check('filtered table and CSV export include all sixty entries', async () => {
    await enterYear(2026);
    await page.locator('#animal-filter').selectOption('6');
    assert.equal(await page.locator('.cycle-cell:visible').count(), 5);
    const promise = page.waitForEvent('download');
    await page.locator('#download-table').click();
    const download = await promise;
    const path = join(out, download.suggestedFilename());
    await download.saveAs(path);
    const csv = await readFile(path, 'utf8');
    assert.equal(csv.trim().split(/\r?\n/).length, 61);
    assert.match(csv, /"2026","병오","丙午"/);
    await page.locator('#animal-filter').selectOption('all');
  });
  await check('five-question quiz, feedback, score, and retry', async () => {
    for (const answer of [1, 1, 0, 1, 2]) {
      await page.locator(`[data-answer="${answer}"]`).click();
      assert.match(await page.locator('.quiz-feedback strong').textContent(), /맞아요/);
      await page.locator('#quiz-next').click();
    }
    assert.match(await page.locator('.quiz-score').textContent(), /5\s*\/\s*5/);
    await page.locator('#quiz-restart').click();
    await page.locator('[data-answer="0"]').click();
    assert.equal(await page.locator('.quiz-option.wrong').count(), 1);
    assert.equal(await page.locator('.quiz-option.correct').count(), 1);
  });
  await check('playback is explicit, adjustable, and pausable', async () => {
    await enterYear(2026);
    await page.locator('#play-speed').selectOption('450');
    await page.locator('#play-toggle').click();
    await page.waitForFunction(() => Number(document.querySelector('#year-input').value) >= 2027);
    await page.locator('#play-toggle').click();
    assert.equal(await page.locator('#play-toggle').getAttribute('aria-pressed'), 'false');
    const paused = await year();
    await page.waitForTimeout(600);
    assert.equal(await year(), paused);
    await enterYear(2026);
  });
  await check('starting another interaction pauses playback without losing input or focus', async () => {
    await page.locator('#play-toggle').click();
    await page.locator('#year-input').focus();
    await page.locator('#year-input').fill('198');
    await page.waitForTimeout(600);
    assert.equal(await year(), '198');
    assert.equal(await page.locator('#play-toggle').getAttribute('aria-pressed'), 'false');
    await enterYear(2026);
    await page.locator('#play-toggle').click();
    await page.locator('[data-animal="3"]').focus();
    await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-animal')), '3');
    assert.equal(await page.locator('#play-toggle').getAttribute('aria-pressed'), 'false');
  });
  await check('responsive layouts and visible controls', async () => {
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: width < 640 ? 844 : 1080 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `overflow at ${width}px`);
      await page.screenshot({ path: join(out, `layout-${width}.png`), fullPage: true });
    }
    await page.goto(new URL('?year=2008', base).href, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('#center-ko').textContent(), '무자');
  });
  await check('mobile touch drag remains attached to the dial', async () => {
    const touchContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const touchPage = await touchContext.newPage();
    await touchPage.goto(new URL('?year=2026', base).href, { waitUntil: 'networkidle' });
    await touchPage.locator('#time-wheel').scrollIntoViewIfNeeded();
    const box = await touchPage.locator('#time-wheel').boundingBox();
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2, radius = box.width * .40;
    const client = await touchContext.newCDPSession(touchPage);
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy - radius }] });
    for (let step = 1; step <= 10; step++) {
      const angle = -Math.PI / 2 + step * Math.PI / 60;
      await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius }] });
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    assert.equal(await touchPage.locator('#year-input').inputValue(), '2021');
    assert.equal(await touchPage.locator('#wheel-shell').getAttribute('class'), 'wheel-shell');
    await touchContext.close();
  });
  await check('readable explanation and source links without JavaScript', async () => {
    const plainContext = await browser.newContext({ javaScriptEnabled: false });
    const plainPage = await plainContext.newPage();
    await plainPage.goto(base, { waitUntil: 'domcontentloaded' });
    assert.match(await plainPage.locator('#principle').textContent(), /최소공배수/);
    assert.equal(await plainPage.locator('#sources noscript a').count(), 3);
    assert.equal(await plainPage.locator('.noscript-note').isVisible(), true);
    await plainContext.close();
  });
  assert.deepEqual(errors, [], 'browser runtime errors');
  assert.deepEqual(failed, [], 'failed resource loads');
  console.log(JSON.stringify({ checks: results.length, results, errors, failed }, null, 2));
} finally {
  await browser.close();
  if (localServer) await new Promise((resolve) => localServer.close(resolve));
}
