import { chromium } from 'playwright-core';
import fs from 'node:fs';

const BASE = process.env.E2E_URL || 'http://127.0.0.1:5173';
const exe = [process.env.E2E_BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium', '/usr/bin/google-chrome'].filter(Boolean).find((p) => fs.existsSync(p));

const results = [];
const check = (name, cond, extra = '') => { results.push([!!cond, extra ? `${name} (${extra})` : name]); };

const call = async (method, route, token, body) => {
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(`${BASE}/api${route}`, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
      return { status: r.status, data: r.status === 204 ? null : await r.json().catch(() => null) };
    } catch (e) { if (attempt >= 2) throw e; }
  }
};

const passwordFor = (email) => (email.startsWith('admin@') ? process.env.E2E_ADMIN_PASSWORD : process.env.E2E_PASSWORD) || 'Password123!';
const browser = await chromium.launch({ executablePath: exe, headless: true });
const problems = [];
const newPage = async (viewport = { width: 1280, height: 900 }) => {
  const p = await (await browser.newContext({ viewport, locale: 'sq-AL' })).newPage();
  p.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text().slice(0, 140)}`); });
  p.on('response', (r) => { if (r.status() >= 400 && !/\/api\/auth\/me/.test(r.url())) problems.push(`${r.status()} ${r.url()}`); });
  return p;
};
const eager = (p) => p.evaluate(async () => {
  for (const i of document.images) i.loading = 'eager';
  await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
});
const imagesOk = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].every((i) => i.complete && i.naturalWidth > 0 && !/placeholder/.test(i.getAttribute('src'))), sel);

try {
  const admin = (await call('POST', '/auth/login', null, { email: 'admin@rental-ks.example', password: passwordFor('admin@rental-ks.example') })).data;
  const approved = (await call('GET', '/admin/apartments?status=approved&limit=100', admin.token)).data.apartments;
  const pending = (await call('GET', '/admin/apartments?status=pending&limit=100', admin.token)).data.apartments;
  const sources = (await call('GET', '/admin/sources', admin.token)).data.sources;
  const researchIds = sources.map((s) => s.apartment_id);

  const list = (await call('GET', '/apartments?limit=48')).data;
  const publicIds = list.apartments.map((a) => a.id);
  check('public API lists exactly the approved, available real listings', list.pagination.total === approved.filter((a) => a.is_available).length && list.pagination.total >= 1, `${list.pagination.total} public`);
  check('no public listing is a demo listing', list.apartments.every((a) => a.is_demo === 0));
  check('every public listing has a cover photo', list.apartments.every((a) => a.cover && a.cover.startsWith('/uploads/')));
  check('a demo listing id is not found when requested directly', (await call('GET', '/apartments/1')).status === 404);
  const cities = (await call('GET', '/cities')).data.cities;
  check('public city counts add up to the public listings', cities.reduce((n, c) => n + c.apartment_count, 0) === list.pagination.total);
  check('public statistics match the public listings', (await call('GET', '/analytics/public')).data.apartments === list.pagination.total);

  const researchHidden = researchIds.filter((id) => !publicIds.includes(id));
  check('researched listings that are not authorised stay hidden (404 for visitors)', (await Promise.all(researchHidden.map(async (id) => (await call('GET', `/apartments/${id}`)).status))).every((s) => s === 404), `${researchHidden.length} hidden`);
  check('hidden researched listings are in the admin pending queue', researchHidden.every((id) => pending.some((a) => a.id === id)));

  const details = [];
  for (const id of publicIds) details.push((await call('GET', `/apartments/${id}`)).data.apartment);
  const allImages = details.flatMap((d) => d.images);
  check('every public listing has photos with exactly one primary, positions in order', details.every((d) => d.images.length >= 1 && d.images.filter((i) => i.is_primary).length === 1 && d.images.every((i, k) => i.position === k)));
  check('the cover shown on cards is the primary photo', list.apartments.every((a) => details.find((d) => d.id === a.id).images.find((i) => i.is_primary).url === a.cover));
  check('no photo is shared between two listings', new Set(allImages.map((i) => i.url)).size === allImages.length);
  check('every photo folder name matches the listing it is attached to', details.every((d) => new Set(d.images.map((i) => i.url.split('/').slice(0, -1).join('/'))).size === 1));
  const hiddenImages = [];
  for (const id of researchHidden) { const d = (await call('GET', `/apartments/${id}`, admin.token)).data.apartment; hiddenImages.push(...d.images); }
  const every = [...allImages, ...hiddenImages].filter((i) => i.url.startsWith('/'));
  const external = [...allImages, ...hiddenImages].filter((i) => !i.url.startsWith('/'));
  check('external source photo references exist only on unpublished listings', allImages.every((i) => i.url.startsWith('/uploads/')) && external.every((i) => i.url.startsWith('https://')), `${external.length} references`);
  const codes = [];
  for (let k = 0; k < every.length; k += 8) codes.push(...await Promise.all(every.slice(k, k + 8).map(async (i) => { const r = await fetch(`${BASE}${i.url}`); await r.arrayBuffer(); return [r.status, r.headers.get('content-type')]; })));
  check(`all ${every.length} stored photo URLs return HTTP 200 as images`, codes.every(([s, t]) => s === 200 && /^image\//.test(t)), `${codes.filter(([s]) => s !== 200).length} failing`);
  check('103 photos are stored and attached to listings', every.length === 103, `${every.length}`);

  const home = await newPage();
  await home.goto(BASE); await home.waitForSelector('.hero h1'); await home.waitForSelector('.grid.feature a.card'); await eager(home);
  const featured = await home.locator('.grid.feature a.card').count();
  check('homepage featured cards all show their real photo', featured >= 1 && await imagesOk(home, '.grid.feature .apt-img img'), `${featured} cards`);
  check('homepage has no demo wording', !/\bdemo\b/i.test(await home.locator('body').innerText()));

  const search = await newPage();
  const seen = [];
  for (let pg = 1; pg <= Math.ceil(list.pagination.total / 9); pg++) {
    await search.goto(`${BASE}/banesat?page=${pg}`); await search.waitForSelector('.grid a.card'); await eager(search);
    seen.push(...await search.locator('.grid a.card').evaluateAll((els) => els.map((e) => Number(e.getAttribute('href').split('/').pop()))));
    check(`search results page ${pg}: every card shows its real photo`, await imagesOk(search, '.grid .apt-img img'));
  }
  check('pagination reaches every public listing exactly once', seen.length === publicIds.length && new Set(seen).size === seen.length && publicIds.every((id) => seen.includes(id)));
  await search.goto(`${BASE}/banesat?city=Prishtina`); await search.waitForSelector('.grid a.card'); await eager(search);
  check('city filter keeps real photos', await imagesOk(search, '.grid .apt-img img'));
  await search.goto(`${BASE}/banesat?bedrooms=2&sort=price_asc`); await search.waitForSelector('.grid a.card'); await eager(search);
  const prices = (await search.locator('.apt-price').allInnerTexts()).map((t) => parseInt(t.replace(/[^\d]/g, ''), 10));
  check('bedroom filter and price sort work on real listings', prices.length > 0 && prices.every((p, i) => i === 0 || p >= prices[i - 1]), prices.join(','));
  await search.goto(`${BASE}/banesat?view=map`); await search.waitForSelector('.map'); await search.waitForTimeout(800);
  check('map view loads without errors', (await search.locator('.map').count()) === 1);

  const det = await newPage();
  for (const d of details) {
    await det.goto(`${BASE}/banesat/${d.id}`); await det.waitForSelector('.gallery .main img'); await eager(det);
    const total = d.images.length;
    check(`listing #${d.id}: main photo and thumbnails load (${total} photos)`, await imagesOk(det, '.gallery img'));
    if (total > 1) {
      check(`listing #${d.id}: counter starts at 1 / ${total}`, (await det.locator('.gallery .count').innerText()).replace(/\s/g, '') === `1/${total}`);
      for (let k = 0; k < total - 1; k++) await det.click('.gallery .main .g-nav.next');
      check(`listing #${d.id}: next button reaches the last photo`, (await det.locator('.gallery .count').innerText()).replace(/\s/g, '') === `${total}/${total}` && (await det.locator('.gallery .main img').getAttribute('src')).endsWith(d.images[total - 1].url));
      await det.click('.gallery .main .g-nav.next');
      check(`listing #${d.id}: gallery wraps to the first photo`, (await det.locator('.gallery .count').innerText()).replace(/\s/g, '') === `1/${total}`);
    }
    check(`listing #${d.id}: price, owner and contact form present`, /€/.test(await det.locator('.price-big').first().innerText()) && (await det.locator('#cm').count()) === 1 && (await det.locator('#sd').count()) === 1);
  }
  const big = details.reduce((a, b) => (b.images.length > a.images.length ? b : a));
  await det.goto(`${BASE}/banesat/${big.id}`); await det.waitForSelector('.gallery .main img'); await eager(det);
  await det.click('.gallery .main img'); await det.waitForSelector('.lightbox');
  await det.keyboard.press('ArrowRight'); await det.keyboard.press('ArrowRight');
  check('lightbox: arrow keys move through the photos', (await det.locator('.lightbox .g-count').innerText()).replace(/\s/g, '') === `3/${big.images.length}` && (await det.locator('.lightbox img').getAttribute('src')).endsWith(big.images[2].url));
  await det.keyboard.press('Escape');
  check('lightbox: Escape closes it', (await det.locator('.lightbox').count()) === 0);
  check('thumbnail strip follows the selected photo', (await det.locator('.thumbs button.on').count()) === 1);

  const problemsBefore = problems.length;
  const adminPage = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'sq-AL' })).newPage();
  await adminPage.addInitScript((t) => localStorage.setItem('sre_token', t), admin.token);
  const withExternal = [];
  for (const id of researchHidden) { const d = (await call('GET', `/apartments/${id}`, admin.token)).data.apartment; if (d.images.some((i) => i.url.startsWith('https://'))) withExternal.push(d); }
  const notRendering = [];
  for (const d of withExternal) {
    await adminPage.goto(`${BASE}/banesat/${d.id}`); await adminPage.waitForSelector('.gallery .main img'); await eager(adminPage);
    if (!(await imagesOk(adminPage, '.gallery img'))) notRendering.push(d.id);
  }
  check('the admin can review every unpublished listing with its source photos', notRendering.length === 0, `${withExternal.length} listings, failing: ${notRendering.join(',') || 'none'}`);

  const allCities = (await call('GET', '/cities')).data.cities;
  const searchable = allCities.filter((c) => c.apartment_count > 0).map((c) => c.name).sort();
  const cityPage = await newPage();
  for (const route of ['/', '/banesat']) {
    await cityPage.goto(BASE + route); await cityPage.waitForSelector(route === '/' ? '#city option:nth-child(2)' : '#fc option:nth-child(2)', { state: 'attached' });
    const offered = (await cityPage.locator(route === '/' ? '#city option' : '#fc option').evaluateAll((els) => els.map((e) => e.value).filter(Boolean))).sort();
    check(`city selector on ${route} offers exactly the cities that have a public listing`, JSON.stringify(offered) === JSON.stringify(searchable), offered.join(', '));
  }
  for (const c of allCities) {
    const r = (await call('GET', `/apartments?city=${encodeURIComponent(c.name)}&limit=48`)).data;
    await cityPage.goto(`${BASE}/banesat?city=${encodeURIComponent(c.name)}`); await cityPage.waitForSelector('.grid a.card, .empty');
    const cards = await cityPage.locator('.grid a.card').count();
    check(`city ${c.name}: search returns its own listings only`, r.pagination.total === c.apartment_count && r.apartments.every((a) => a.city === c.name) && cards === Math.min(r.pagination.total, 9), `${r.pagination.total} public`);
  }

  const hiddenPage = await newPage();
  await hiddenPage.goto(`${BASE}/banesat/${researchHidden[0]}`); await hiddenPage.waitForSelector('h2');
  check('a direct link to a hidden researched listing says it was not found', /Banesa nuk u gjet/.test(await hiddenPage.locator('main').innerText()));
  problems.length = problemsBefore;
  await hiddenPage.goto(`${BASE}/kycu`); await hiddenPage.waitForSelector('form');
  check('login page has no demo account box or shared password', !/Password123|demo/i.test(await hiddenPage.locator('main').innerText()));

  const phone = await newPage({ width: 390, height: 844 });
  for (const route of ['/', '/banesat', `/banesat/${big.id}`]) {
    await phone.goto(BASE + route); await phone.waitForSelector('.hero, .grid a.card, .gallery'); await eager(phone);
    check(`phone: no horizontal overflow on ${route}`, (await phone.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 1);
  }
  check('phone: gallery photos load', await imagesOk(phone, '.gallery img'));

  check('no failed requests, page errors or console errors in any browser page', problems.length === 0, problems.slice(0, 3).join(' | '));
} catch (e) {
  results.push([false, `unexpected error: ${e.message.split('\n')[0]} ${e.cause?.code || ''} ${e.cause?.message || ''}`]);
} finally {
  await browser.close();
}
for (const [ok, name] of results) console.log(`${ok ? '✔' : '✘'} ${name}`);
const failed = results.filter((x) => !x[0]).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
if (failed) process.exitCode = 1;
