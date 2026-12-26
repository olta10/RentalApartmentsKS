/* Browser smoke test against a running stack (frontend on :5173 proxying the API on :4000).
 *   node e2e/smoke.mjs
 * Uses the system Edge/Chrome through playwright-core (set E2E_BROWSER to override the executable path).
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.E2E_URL || 'http://127.0.0.1:5173';
const SHOTS = process.env.E2E_SHOTS || path.join(process.cwd(), 'e2e', 'screenshots');
const CANDIDATES = [process.env.E2E_BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium', '/usr/bin/google-chrome'].filter(Boolean);
const executablePath = CANDIDATES.find((p) => fs.existsSync(p));
fs.mkdirSync(SHOTS, { recursive: true });

let passed = 0;
const step = async (name, fn) => {
  try { await fn(); passed++; console.log(`  ✔ ${name}`); } catch (e) { console.error(`  ✘ ${name}\n    ${e.message.split('\n')[0]}`); process.exitCode = 1; throw e; }
};
const eq = (a, b, m) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
const ok = (c, m) => { if (!c) throw new Error(m); };

const browser = await chromium.launch({ executablePath, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 }, locale: 'sq-AL' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });

const created = { listing: null, reservation: null, favorite: null, fixture: null };
page.on('response', async (r) => {
  const { pathname } = new URL(r.url());
  if (r.request().method() !== 'POST' || r.status() !== 201) return;
  try {
    if (pathname === '/api/apartments') created.listing = (await r.json()).apartment.id;
    else if (pathname === '/api/reservations') created.reservation = (await r.json()).reservation.id;
    else if (/^\/api\/favorites\/\d+$/.test(pathname)) created.favorite = Number(pathname.split('/').pop());
  } catch { /* body not readable: nothing to track */ }
});

const passwordFor = (email) => (email.startsWith('admin@') ? process.env.E2E_ADMIN_PASSWORD : process.env.E2E_PASSWORD) || 'Password123!';
const login = async (email) => {
  await page.goto(`${BASE}/kycu`);
  await page.fill('#email', email); await page.fill('#pw', passwordFor(email));
  await page.click('button:has-text("Kyçu")');
  await page.waitForURL((u) => !u.pathname.includes('/kycu'));
};
const logout = async () => { await page.click('button:has-text("Dil")'); await page.waitForSelector('a:has-text("Kyçu")'); };

const call = async (method, route, token, body) => {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`${BASE}/api${route}`, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
      return { status: res.status, data: res.status === 204 ? null : await res.json().catch(() => null) };
    } catch (e) { if (attempt >= 2) throw e; }
  }
};
const apiLogin = async (email) => {
  const r = await call('POST', '/auth/login', null, { email, password: passwordFor(email) });
  if (r.status !== 200) throw new Error(`login ${email} -> ${r.status}`);
  return r.data.token;
};

async function cleanup() {
  const left = [];
  const attempt = async (what, fn) => { try { await fn(); } catch (e) { left.push(`${what} (${e.message})`); } };
  const expect = (r, ...codes) => { if (!codes.includes(r.status)) throw new Error(`HTTP ${r.status}`); };

  if (created.listing || created.reservation || created.fixture) {
    await attempt('admin login', async () => {
      const admin = await apiLogin('admin@rental-ks.example');
      if (created.reservation) await attempt(`reservation #${created.reservation}`, async () => expect(await call('DELETE', `/admin/reservations/${created.reservation}`, admin), 204, 404));
      if (created.fixture) await attempt(`fixture #${created.fixture}`, async () => expect(await call('DELETE', `/apartments/${created.fixture}`, admin), 204, 404));
      if (created.listing) await attempt(`listing #${created.listing}`, async () => {
        const got = await call('GET', `/apartments/${created.listing}`, admin);
        if (got.status === 404) return;
        for (const img of got.data.apartment.images) expect(await call('DELETE', `/apartments/${created.listing}/images/${img.id}`, admin), 200);
        expect(await call('DELETE', `/apartments/${created.listing}`, admin), 204);
      });
    });
  }
  if (created.favorite) {
    await attempt(`favourite on apartment #${created.favorite}`, async () => {
      const renter = await apiLogin('blerta.morina@example.com');
      expect(await call('DELETE', `/favorites/${created.favorite}`, renter), 204);
    });
  }
  if (left.length) console.error(`cleanup INCOMPLETE, remove manually: ${left.join('; ')}`);
  else if (created.listing || created.reservation || created.favorite) console.log('cleanup: removed the E2E listing (and photo), reservation and favourite created by this run');
}

try {
  console.log('UI smoke test');
  const fixtureOwner = 'arben.krasniqi@example.com';
  {
    const adminToken = await apiLogin('admin@rental-ks.example');
    const ownerToken = await apiLogin(fixtureOwner);
    const made = await call('POST', '/apartments', ownerToken, { title: 'Apartament fikstur për testin', description: 'Njoftim i përkohshëm për testin automatik; fshihet në fund.', cityId: 1, neighborhood: 'Dardania', priceMonthly: 310, bedrooms: 2, bathrooms: 1, areaM2: 60, type: 'apartment' });
    if (made.status !== 201) throw new Error(`fixture listing -> ${made.status}`);
    created.fixture = made.data.apartment.id;
    await call('PATCH', `/admin/apartments/${created.fixture}/status`, adminToken, { status: 'approved' });
  }
  await step('homepage renders hero, stats and featured apartments', async () => {
    await page.goto(BASE);
    await page.waitForSelector('.hero h1');
    await page.waitForSelector('.grid a.card');
    ok((await page.locator('.grid a.card').count()) >= 3, 'featured cards');
    ok(/€/.test(await page.locator('.apt-price').first().innerText()), 'prices in EUR');
    await page.screenshot({ path: path.join(SHOTS, '01-home.png') });
  });

  await step('hero search by city + max price filters the listing page', async () => {
    await page.selectOption('#city', 'Prishtina');
    await page.fill('#mp', '900');
    await page.click('.search-card button[type=submit]');
    await page.waitForURL(/\/banesat\?.*city=Prishtina/);
    await page.waitForSelector('.filters');
    await page.waitForSelector('.grid a.card');
    const locs = await page.locator('.apt-loc').allInnerTexts();
    ok(locs.length > 0 && locs.every((l) => /prishtina/i.test(l)), 'all results in Prishtina: ' + JSON.stringify(locs) + page.url());
    await page.screenshot({ path: path.join(SHOTS, '02-listing.png') });
  });

  await step('sidebar filters (bedrooms + sort) narrow results', async () => {
    await page.selectOption('#fb', '2');
    await page.selectOption('#fs', 'price_asc');
    await Promise.all([page.waitForResponse((r) => r.url().includes('/api/apartments') && r.url().includes('bedrooms=2')), page.click('.filters button[type=submit]')]);
    await page.waitForSelector('.grid a.card');
    const prices = (await page.locator('.apt-price').allInnerTexts()).map((t) => parseInt(t.replace(/[^\d]/g, ''), 10));
    ok(prices.length > 0, 'has results');
    ok(prices.every((p, i) => i === 0 || p >= prices[i - 1]), `sorted ascending: ${prices}`);
  });

  let ownerEmail;
  await step('renter logs in, favourites and reserves an apartment', async () => {
    await login('blerta.morina@example.com');
    await page.goto(`${BASE}/banesat/${created.fixture}`);
    await page.waitForSelector('.gallery');
    await page.click('button:has-text("Ruaj")');
    await page.waitForSelector('button:has-text("Ruajtur")');
    ownerEmail = fixtureOwner;
    const off = Math.floor(Date.now() / 1000) % 5000; // unique window per run so repeated runs never overlap an accepted reservation
    const d = (n) => new Date(Date.UTC(2030, 0, 1) + n * 86400000).toISOString().slice(0, 10);
    await page.fill('#sd', d(off)); await page.fill('#ed', d(off + 20));
    await page.waitForSelector('.alert-ok');
    await page.click('button:has-text("Dërgo kërkesën për rezervim")');
    await page.waitForURL('**/paneli');
    await page.waitForSelector('table tbody tr');
    ok((await page.locator('table tbody tr').first().innerText()).includes('Në pritje'), 'new reservation is pending');
    await page.screenshot({ path: path.join(SHOTS, '03-renter-dashboard.png') });
  });

  await step('favourites page lists the saved apartment', async () => {
    await page.goto(`${BASE}/te-preferuarat`);
    await page.waitForSelector('.grid a.card');
    ok((await page.locator('.grid a.card').count()) >= 1, 'favorite present');
  });

  await step('renter messages the owner from the detail page', async () => {
    await page.goto(`${BASE}/banesat/${created.fixture}`);
    await page.fill('#cm', 'Përshëndetje, jam i interesuar për banesën.');
    await page.click('button:has-text("Dërgo mesazhin")');
    await page.waitForSelector('text=Mesazhi u dërgua');
  });
  await logout();

  await step('owner accepts the reservation request', async () => {
    await login(ownerEmail);
    await page.waitForURL('**/pronari');
    await page.click('[role=tab]:has-text("Kërkesat")');
    await page.waitForSelector('button:has-text("Prano")');
    await page.locator('button:has-text("Prano")').first().click();
    await page.waitForSelector('.toast:has-text("pranua")');
    await page.screenshot({ path: path.join(SHOTS, '04-owner-requests.png') });
  });

  await step('owner creates a listing with a photo upload', async () => {
    await page.click('[role=tab]:has-text("Njoftimet e mia")');
    await page.click('button:has-text("+ Njoftim i ri")');
    await page.fill('#t', 'Apartament E2E me pamje nga qyteti');
    await page.selectOption('#c', { label: 'Prizren' });
    await page.fill('#n', 'Lumbardhi'); await page.fill('#p', '333'); await page.fill('#m2', '64');
    await page.fill('#d', 'Banesë e re e krijuar nga testi automatik me të gjitha pajisjet.');
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
    await page.setInputFiles('#img', { name: 'foto.png', mimeType: 'image/png', buffer: png });
    await page.click('.modal button:has-text("Ruaj")');
    await page.waitForSelector('.toast:has-text("krijua")');
    await page.waitForSelector('tr:has-text("Apartament E2E") .chip:has-text("Në pritje")');
    await page.screenshot({ path: path.join(SHOTS, '05-owner-listings.png') });
  });

  await step('owner cannot open the admin area (redirected)', async () => {
    await page.goto(`${BASE}/admin`);
    await page.waitForURL('**/pronari');
  });
  await logout();

  await step('admin approves the new listing and sees analytics', async () => {
    await login('admin@rental-ks.example');
    await page.waitForURL('**/admin');
    await page.waitForSelector('.kpi');
    ok((await page.locator('.kpi').count()) >= 4, 'KPI tiles');
    await page.waitForSelector('text=Rezultatet e Kafka');
    await page.screenshot({ path: path.join(SHOTS, '06-admin-analytics.png'), fullPage: true });
    await page.click('[role=tab]:has-text("Njoftimet")');
    await page.waitForSelector('tr:has-text("Apartament E2E")');
    await page.locator('tr:has-text("Apartament E2E") button:has-text("Apovo")').click();
    await page.waitForSelector('.toast:has-text("aprovua")');
  });

  await step('approved listing is now publicly searchable', async () => {
    await logout().catch(() => {});
    await page.goto(`${BASE}/banesat?q=E2E`);
    await page.waitForSelector('.grid a.card');
    ok((await page.locator('.grid a.card h3').first().innerText()).includes('E2E'), 'listing visible');
  });

  await step('admin users tab lists users', async () => {
    await login('admin@rental-ks.example');
    await page.click('[role=tab]:has-text("Përdoruesit")');
    await page.waitForSelector('table tbody tr');
    ok((await page.locator('table tbody tr').count()) >= 10, 'user rows');
  });

  await step('mobile layout has no horizontal overflow', async () => {
    await page.setViewportSize({ width: 390, height: 800 });
    for (const p of ['/', '/banesat']) {
      await page.goto(`${BASE}${p}`);
      await page.waitForSelector('.grid a.card, .hero');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      ok(overflow <= 1, `horizontal overflow ${overflow}px on ${p}`);
    }
    await page.screenshot({ path: path.join(SHOTS, '07-mobile.png') });
  });

  await step('no browser console/page errors', async () => { eq(errors.length, 0, `errors: ${errors.join(' | ')}`); });
  console.log(`\n${passed} UI checks passed`);
} catch {
  await page.screenshot({ path: path.join(SHOTS, 'failure.png'), fullPage: true }).catch(() => {});
  console.error('page errors:', errors);
} finally {
  await cleanup();
  await browser.close();
}
