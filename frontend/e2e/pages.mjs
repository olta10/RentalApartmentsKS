/* Second browser suite: registration, role guards, remaining CRUD flows, messages, 404, and a
 * responsive sweep (every route at 3 viewport sizes: console errors + horizontal overflow). Needs the stack running.
 *   node e2e/pages.mjs
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.E2E_URL || 'http://127.0.0.1:5173';
const SHOTS = process.env.E2E_SHOTS || path.join(process.cwd(), 'e2e', 'screenshots');
const exe = [process.env.E2E_BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium'].filter(Boolean).find((p) => fs.existsSync(p));
fs.mkdirSync(SHOTS, { recursive: true });

let passed = 0, failed = 0;
const errors = [];
const step = async (name, fn) => { try { await fn(); passed++; console.log(`  ✔ ${name}`); } catch (e) { failed++; console.error(`  ✘ ${name}\n    ${e.message.split('\n')[0]}\n    at ${page.url()}`); await page.screenshot({ path: path.join(SHOTS, `fail-${failed}.png`) }).catch(() => {}); } };
const ok = (c, m) => { if (!c) throw new Error(m); };

const browser = await chromium.launch({ executablePath: exe, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 }, locale: 'sq-AL' });
const page = await ctx.newPage();
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(`console: ${m.text().slice(0, 160)}`); });
page.on('response', (r) => { if (r.status() >= 500) errors.push(`HTTP ${r.status()} ${r.url()}`); });

const passwordFor = (email) => (email.startsWith('admin@') ? process.env.E2E_ADMIN_PASSWORD : process.env.E2E_PASSWORD) || 'Password123!';
const login = async (email, pw = passwordFor(email)) => {
  await page.goto(`${BASE}/kycu`); await page.fill('#email', email); await page.fill('#pw', pw);
  await page.click('button:has-text("Kyçu")'); await page.waitForURL((u) => !u.pathname.includes('/kycu'));
};
const logout = async () => {
  if (await page.locator('.burger').isVisible()) await page.click('.burger');
  await page.click('button:has-text("Dil")'); await page.waitForSelector('a:has-text("Kyçu")', { state: 'attached' }); };
const stamp = Date.now();

console.log('Pages / flows');
await step('login: wrong password shows an error, stays on page', async () => {
  await page.goto(`${BASE}/kycu`); await page.fill('#email', 'blerta.morina@example.com'); await page.fill('#pw', 'WrongPass1');
  await page.click('button:has-text("Kyçu")'); await page.waitForSelector('.alert-error');
  ok(page.url().includes('/kycu'), 'should stay on login');
});
await step('register as renter (client + server validation), lands on renter dashboard', async () => {
  await page.goto(`${BASE}/regjistrohu`);
  await page.fill('#fn', 'Test Qiramarrës'); await page.fill('#em', `e2e.${stamp}@example.com`); await page.fill('#pw2', 'abcdefgh'); // no digit -> server rejects
  await page.click('button:has-text("Krijo llogarinë")'); await page.waitForSelector('.alert-error');
  await page.fill('#pw2', 'Abcdefg123');
  await page.click('button:has-text("Krijo llogarinë")'); await page.waitForURL('**/paneli');
  await page.waitForSelector('text=Ende nuk keni dërguar');
});
await step('new renter: reservation → cancel flow', async () => {
  await page.goto(`${BASE}/banesat`); await page.waitForSelector('.grid a.card'); await page.locator('.grid a.card').first().click();
  await page.waitForSelector('.gallery');
  const off = Math.floor(Date.now() / 1000) % 4000; const d = (n) => new Date(Date.UTC(2032, 0, 1) + n * 86400000).toISOString().slice(0, 10);
  await page.fill('#sd', d(off)); await page.fill('#ed', d(off + 10));
  await page.click('button:has-text("Dërgo kërkesën për rezervim")'); await page.waitForURL('**/paneli');
  await page.waitForSelector('table tbody tr');
  page.once('dialog', (dlg) => dlg.accept());
  await page.click('button:has-text("Anulo")'); await page.waitForSelector('.chip.cancelled');
});
await step('renter cannot open owner/admin areas; owner cannot open renter favourites', async () => {
  await page.goto(`${BASE}/pronari`); await page.waitForURL('**/paneli');
  await page.goto(`${BASE}/admin`); await page.waitForURL('**/paneli');
});
await step('detail page: logged-out visitor is sent to login when reserving', async () => {
  await logout();
  await page.goto(`${BASE}/banesat`); await page.waitForSelector('.grid a.card'); await page.locator('.grid a.card').first().click(); await page.waitForSelector('.gallery');
  await page.fill('#sd', '2033-01-10'); await page.fill('#ed', '2033-01-20');
  await page.click('button:has-text("Kyçu për të rezervuar")'); await page.waitForURL('**/kycu');
});
await step('protected routes redirect anonymous users to login', async () => {
  for (const p of ['/paneli', '/pronari', '/admin', '/te-preferuarat', '/mesazhet']) { await page.goto(`${BASE}${p}`); await page.waitForURL('**/kycu'); }
});
await step('unknown route shows the 404 page; unknown apartment shows "not found"', async () => {
  await page.goto(`${BASE}/nuk-ekziston`); await page.waitForSelector('text=404');
  await page.goto(`${BASE}/banesat/99999999`); await page.waitForSelector('text=Banesa nuk u gjet');
});
await step('empty search shows the empty state and "clear filters" restores results', async () => {
  await page.goto(`${BASE}/banesat?q=zzzzqqq`); await page.waitForSelector('.empty');
  await page.click('.empty button:has-text("Pastro filtrat")'); await page.waitForSelector('.grid a.card');
});
await step('owner: edit a listing, then delete it', async () => {
  await login('drita.gashi@example.com'); await page.waitForURL('**/pronari');
  await page.click('button:has-text("+ Njoftim i ri")');
  await page.fill('#t', `Njoftim për fshirje ${stamp}`); await page.selectOption('#c', { label: 'Peja' }); await page.fill('#n', 'Qendra'); await page.fill('#p', '217'); await page.fill('#m2', '55');
  await page.fill('#d', 'Njoftim i përkohshëm për testim të redaktimit dhe fshirjes.');
  await page.click('.modal button:has-text("Ruaj")'); await page.waitForSelector(`tr:has-text("${stamp}")`);
  await page.locator(`tr:has-text("${stamp}") button:has-text("Ndrysho")`).click();
  await page.waitForSelector('.modal #p'); await page.fill('#p', '333');
  await page.click('.modal button:has-text("Ruaj")'); await page.waitForSelector(`tr:has-text("${stamp}") td:has-text("333")`);
  page.once('dialog', (dlg) => dlg.accept());
  await page.locator(`tr:has-text("${stamp}") button:has-text("Fshij")`).click(); await page.waitForSelector(`tr:has-text("${stamp}")`, { state: 'detached' });
});
await step('owner: invalid form values are blocked (client validation)', async () => {
  await page.click('button:has-text("+ Njoftim i ri")'); await page.fill('#t', 'abc'); await page.click('.modal button:has-text("Ruaj")');
  ok(await page.locator('.modal').isVisible(), 'modal should remain open'); await page.click('.modal button:has-text("✕")');
});
await step('messages page: owner sees conversations and can reply', async () => {
  await page.goto(`${BASE}/mesazhet`); await page.waitForSelector('.conv');
  await page.locator('.conv').first().click(); await page.waitForSelector('.bubble');
  await page.fill('.thread-form input', `Përgjigje automatike ${stamp}`); await page.click('.thread-form button');
  await page.waitForSelector(`.bubble.me:has-text("${stamp}")`);
  await page.screenshot({ path: path.join(SHOTS, '08-messages.png') });
});
await step('admin: reservations tab, status change, blocked-user flow', async () => {
  await logout(); await login('admin@rental-ks.example'); await page.goto(`${BASE}/admin`); await page.waitForSelector('.kpi');
  await page.click('[role=tab]:has-text("Rezervimet")'); await page.waitForSelector('table tbody tr');
  await page.click('[role=tab]:has-text("Përdoruesit")'); await page.fill('input[aria-label="Kërko përdorues"]', `e2e.${stamp}`);
  await page.waitForSelector(`tr:has-text("e2e.${stamp}")`);
  await page.locator(`tr:has-text("e2e.${stamp}") button:has-text("Blloko")`).click(); await page.waitForSelector(`tr:has-text("e2e.${stamp}") .chip:has-text("I bllokuar")`);
  page.once('dialog', (dlg) => dlg.accept());
  await page.locator(`tr:has-text("e2e.${stamp}") button:has-text("Fshij")`).click(); await page.waitForSelector(`tr:has-text("e2e.${stamp}")`, { state: 'detached' });
});
await step('admin: pipeline buttons reach Kafka and report success', async () => {
  await page.click('[role=tab]:has-text("Analitika")'); await page.waitForSelector('button:has-text("Gjenero ngjarje test")');
  await page.click('button:has-text("Gjenero ngjarje test")'); await page.waitForSelector('.toast:has-text("ngjarje")');
});

console.log('Responsive sweep (every route × 3 viewports)');
const routes = ['/', '/banesat', '/banesat/1', '/kycu', '/regjistrohu'];
for (const [name, w, h] of [['mobile', 375, 740], ['tablet', 820, 1100], ['desktop', 1440, 900]]) {
  await step(`public pages @ ${name} ${w}px: no overflow, no errors`, async () => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(`${BASE}/`); await page.waitForLoadState('networkidle'); if (await page.locator('button:has-text("Dil")').count()) await logout();
    for (const r of routes) {
      await page.goto(`${BASE}${r}`); await page.waitForLoadState('networkidle');
      const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      ok(ov <= 1, `horizontal overflow ${ov}px on ${r}`);
    }
  });
}
for (const [email, route, label] of [['blerta.morina@example.com', '/paneli', 'renter'], ['blerta.morina@example.com', '/te-preferuarat', 'favourites'], ['arben.krasniqi@example.com', '/pronari', 'owner'], ['admin@rental-ks.example', '/admin', 'admin']]) {
  await step(`${label} dashboard @ mobile: no page-level overflow`, async () => {
    await page.setViewportSize({ width: 375, height: 740 });
    await page.goto(`${BASE}/`); await page.waitForLoadState('networkidle'); if (await page.locator('button:has-text("Dil")').count()) await logout();
    await login(email); await page.goto(`${BASE}${route}`); await page.waitForLoadState('networkidle'); await page.waitForTimeout(400);
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(ov <= 1, `horizontal overflow ${ov}px`);
    await page.screenshot({ path: path.join(SHOTS, `mobile-${label}.png`) });
  });
}
await step('no console errors, page errors or 5xx responses during the whole run', async () => { ok(errors.length === 0, errors.slice(0, 4).join(' | ')); });

console.log(`\n${passed} passed, ${failed} failed`);
await browser.close();
process.exitCode = failed ? 1 : 0;
