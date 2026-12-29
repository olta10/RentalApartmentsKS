import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.E2E_URL || 'http://127.0.0.1:5173';
const SHOTS = process.env.E2E_SHOTS || path.join(process.cwd(), 'e2e', 'screenshots');
const exe = [process.env.E2E_BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium', '/usr/bin/google-chrome'].filter(Boolean).find((p) => fs.existsSync(p));
fs.mkdirSync(SHOTS, { recursive: true });

const results = [];
const check = (name, cond, extra = '') => { results.push([!!cond, extra ? `${name} (${extra})` : name]); };

const passwordFor = (email) => (email.startsWith('admin@') ? process.env.E2E_ADMIN_PASSWORD : process.env.E2E_PASSWORD) || 'Password123!';
const call = async (method, route, token, body) => {
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(`${BASE}/api${route}`, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
      return { status: r.status, data: r.status === 204 ? null : await r.json().catch(() => null) };
    } catch (e) { if (attempt >= 2) throw e; }
  }
};
const login = async (email) => {
  const r = await call('POST', '/auth/login', null, { email, password: passwordFor(email) });
  if (r.status !== 200) throw new Error(`login ${email} -> ${r.status}`);
  return r.data;
};

const browser = await chromium.launch({ executablePath: exe, headless: true });
const open = async (sess, viewport = { width: 1280, height: 900 }) => {
  const ctx = await browser.newContext({ viewport, locale: 'sq-AL' });
  if (sess) { await ctx.addInitScript((t) => localStorage.setItem('sre_token', t), sess.token); await ctx.route('**/api/auth/me', (r) => r.fulfill({ json: { user: sess.user } })); }
  return ctx.newPage();
};
const countFrom = (text) => Number((text.match(/(\d+)\s+banes/) || [])[1] ?? NaN);
const resultsReady = (p) => p.waitForFunction(() => /\d+ rezultat/.test(document.querySelector('.results-bar span')?.textContent || ''));

let listingId = null; let admin = null; const toRestore = []; const fixtureIds = [];
try {
  admin = await login('admin@rental-ks.example');
  const owner = await login('arben.krasniqi@example.com');
  const renter = await login('blerta.morina@example.com');
  const renter2 = await login('liridon.kelmendi@example.com');

  const fixture = async (title, bedrooms, type, areaM2) => {
    const f = await call('POST', '/apartments', owner.token, { title, description: 'Njoftim i përkohshëm për testim; fshihet automatikisht në fund.', cityId: 1, neighborhood: 'Dardania', priceMonthly: 280, bedrooms, bathrooms: 1, areaM2, type });
    fixtureIds.push(f.data.apartment.id);
    await call('PATCH', `/admin/apartments/${f.data.apartment.id}/status`, admin.token, { status: 'approved' });
  };
  await fixture('ZZ fikstur studio', 0, 'studio', 30);
  await fixture('ZZ fikstur katër dhoma', 4, 'apartment', 140);

  const home = await open(null);
  await home.goto(BASE); await home.waitForSelector('.hero h1'); await home.waitForTimeout(800);
  check('brand: page title is SYSTEM REAL ESTATE', /SYSTEM REAL ESTATE/.test(await home.title()), await home.title());
  check('brand: logo reads SYSTEM / REAL ESTATE', /SYSTEM/.test(await home.locator('.nav .logo-text').innerText()) && /REAL ESTATE/.test(await home.locator('.nav .logo-text').innerText()));
  check('brand: slogan is the hero headline', (await home.locator('.hero h1').innerText()).trim() === 'Më shumë se një pronë, një mundësi e re.');
  for (const route of ['/', '/banesat', '/kycu', '/regjistrohu']) {
    await home.goto(BASE + route); await home.waitForTimeout(600);
    check(`brand: no "Qira.ks" anywhere on ${route}`, !/qira\.ks/i.test(await home.locator('body').innerText()) && !/qira\.ks/i.test(await home.title()));
  }

  await home.goto(BASE); await home.waitForSelector('.hero h1'); await home.waitForTimeout(500);
  const lead = await home.locator('.hero .lead').innerText();
  check('hero: one short sentence about SYSTEM REAL ESTATE, no list of cities', lead.trim() === 'SYSTEM REAL ESTATE ju ndihmon të gjeni prona me qira në të gjithë Kosovën.' && !/Prizren|Pejë|Gjakovë|Ferizaj/.test(lead));
  const footerLinks = await home.locator('.footer a').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  const footerText = (await home.locator('.footer').innerText()).replace(/\s+/g, ' ').trim();
  check('footer: logo, email, phone and Instagram, each with the right link', ['/', 'mailto:system.realestate10@gmail.com', 'tel:+38344673304', 'https://www.instagram.com/system.realestate/'].every((h) => footerLinks.includes(h)) && footerLinks.length === 4, footerLinks.join(' '));
  check('footer: about text, contact, visible @system.realestate handle, slogan and copyright; old sentence gone', /rreth nesh/i.test(footerText) && /çdo pronë përfaqëson më shumë se një hapësirë/.test(footerText) && /kontakt/i.test(footerText) && /044 673 304/.test(footerText) && /@system\.realestate/.test(footerText) && /Më shumë se një pronë, një mundësi e re\./.test(footerText) && new RegExp(`© ${new Date().getFullYear()} SYSTEM REAL ESTATE\\. Të gjitha të drejtat e rezervuara\\.`).test(footerText) && !/Banesa me qira në Prishtinë, Prizren/.test(footerText));
  await home.goto(`${BASE}/banesat`); await home.waitForSelector('.grid a.card');
  check('no demo label, banner or demo account box anywhere in the public pages', (await home.locator('.apt-badge.demo').count()) === 0 && !/\bdemo\b/i.test(await home.locator('body').innerText()) && ((await home.goto(`${BASE}/kycu`)), !/Password123|llogari demo/i.test(await home.locator('body').innerText())));
  await home.goto(BASE); await home.waitForSelector('.tile.type'); await home.waitForTimeout(600);

  await home.goto(BASE); await home.waitForSelector('.tile.type'); await home.waitForTimeout(1000);
  const order = await home.evaluate(() => ['.hero', '#rooms-h', '#cities-h', '#types-h', '.cta'].map((s) => document.querySelector(s)?.getBoundingClientRect().top + scrollY));
  const featuredTop = await home.evaluate(() => document.querySelector('.grid.feature')?.getBoundingClientRect().top + scrollY);
  const seq = [order[0], featuredTop, ...order.slice(1)];
  check('homepage order: hero → featured → rooms → popular searches → types → call to action', seq.every((y, i) => y != null && (i === 0 || y > seq[i - 1])), seq.map(Math.round).join(' < '));
  check('homepage shows featured apartment cards', (await home.locator('.grid.feature a.card').count()) >= 3);

  const stats = (await call('GET', '/analytics/public')).data;
  const tiles = await home.locator('.tile-grid.rooms .tile').allInnerTexts();
  check('rooms section offers Studio, 1, 2, 3 and 4+', tiles.length === 5 && /Studio/.test(tiles[0]) && /4\+/.test(tiles[4]), tiles.map((t) => t.replace(/\n+/g, ' ')).join(' | '));
  const roomChecks = [['Studio / Garsoniere', (a) => a === 0], ['2 dhoma gjumi', (a) => a === 2], ['4+ dhoma gjumi', (a) => a >= 4]];
  for (const [label, ok] of roomChecks) {
    await home.goto(BASE); await home.waitForSelector('.tile.type');
    const tile = home.locator('.tile-grid.rooms .tile', { hasText: label }); const shown = countFrom(await tile.innerText());
    await tile.click(); await home.waitForURL(/\/banesat\?/); await home.waitForSelector('.grid a.card'); await resultsReady(home);
    const res = await home.locator('.results-bar span').first().innerText();
    const apis = (await call('GET', `/apartments?${new URL(home.url()).searchParams.toString()}&limit=48`)).data.apartments;
    check(`rooms "${label}": every listing matches, and the result count equals the homepage count`, apis.length > 0 && apis.every((a) => ok(a.bedrooms)) && countFrom(res.replace(/rezultate?/, 'banesa')) === shown, `${shown} on tile, ${res}`);
  }
  check('room select on the listing page keeps the chosen bucket', (await home.locator('#fb').inputValue()) === '4+');

  await home.goto(BASE); await home.waitForSelector('.tile.city');
  const cityTiles = await home.locator('.tile.city').allInnerTexts();
  const apiCities = (await call('GET', '/cities')).data.cities.filter((c) => c.apartment_count > 0).slice(0, 6);
  check('popular cities are the real top cities by listing count (names and counts match the API)', cityTiles.length === apiCities.length && apiCities.every((c, i) => cityTiles[i].includes(c.name) && countFrom(cityTiles[i]) === c.apartment_count), cityTiles.map((t) => t.split('\n')[0]).join(', '));
  const first = home.locator('.tile.city').first(); const cityName = (await first.locator('strong').innerText()).trim(); const cityCount = countFrom(await first.innerText());
  await first.click(); await home.waitForURL(/city=/); await home.waitForSelector('.grid a.card'); await resultsReady(home);
  const locs = await home.locator('.apt-loc').allInnerTexts();
  check(`city tile "${cityName}" opens only listings in that city, same count`, locs.every((l) => l.toLowerCase().includes(cityName.toLowerCase())) && countFrom((await home.locator('.results-bar span').first().innerText()).replace(/rezultate?/, 'banesa')) === cityCount);

  await home.goto(BASE); await home.waitForSelector('.tile.type');
  const typeTiles = await home.locator('.tile.type').allInnerTexts();
  check('types section lists only types that exist in the data, with real counts', typeTiles.length === stats.types.length && stats.types.every((t) => typeTiles.some((x) => countFrom(x) === t.count)), typeTiles.map((t) => t.split('\n')[0]).join(', '));
  check('"Studio" and "Garsoniere" are one category (the same type in the database)', typeTiles.filter((t) => /Studio|Garsoniere/.test(t)).length === 1);
  const st = home.locator('.tile.type', { hasText: 'Studio' }); const studioCount = countFrom(await st.innerText());
  await st.click(); await home.waitForURL(/type=studio/); await home.waitForSelector('.grid a.card');
  const studios = (await call('GET', '/apartments?type=studio&limit=48')).data;
  check('type tile "Studio / Garsoniere" opens only studios', studios.apartments.length === studioCount && studios.apartments.every((a) => a.type === 'studio'));

  const all = []; for (let pg = 1; pg <= 3; pg++) all.push(...(await call('GET', `/apartments?limit=48&page=${pg}`)).data.apartments);
  const covers = all.map((a) => a.cover).filter(Boolean);
  check('no listing uses an external stock photo', covers.every((u) => u.startsWith('/uploads/')), `${all.length} listings, ${covers.length} with a photo`);
  check('no photo is shared between different listings', new Set(covers).size === covers.length);
  const ph = await open(null); await ph.goto(`${BASE}/banesat`); await ph.waitForSelector('.grid a.card');
  await ph.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }); })));
  check('listings without a photo show the neutral placeholder (no broken images)', await ph.evaluate(() => [...document.querySelectorAll('.apt-img img')].every((i) => i.complete && i.naturalWidth > 0)));

  const c = await call('POST', '/apartments', owner.token, { title: 'ZZ test me pikë të saktë', description: 'Njoftim i përkohshëm për verifikimin e hartës; fshihet menjëherë.', cityId: 1, neighborhood: 'Dardania', address: 'Rr. Test 1', latitude: 42.65, longitude: 21.16, priceMonthly: 321, bedrooms: 2, bathrooms: 1, areaM2: 60, type: 'apartment', furnished: true });
  listingId = c.data.apartment.id; check('API stores exact coordinates', c.status === 201 && c.data.apartment.latitude === 42.65);
  await call('PATCH', `/admin/apartments/${listingId}/status`, admin.token, { status: 'approved' });

  const p = await open(null);
  await p.goto(`${BASE}/banesat?view=map&city=Prishtina`); await p.waitForSelector('.map .pin-price'); await p.waitForTimeout(1200);
  check('results map: one exact price marker plus approximate city markers', (await p.locator('.map .pin-price').count()) === 1 && (await p.locator('.map .pin-city').count()) >= 1);
  await p.locator('.map .pin-price').first().click(); await p.waitForSelector('.map-popup'); await p.waitForTimeout(500);
  const pop = await p.locator('.map-popup').innerText();
  check('marker popup shows image, price, address and a link', /321/.test(pop) && /Rr\. Test 1/.test(pop) && /Shiko banesën/.test(pop) && (await p.locator('.map-popup img').count()) === 1);
  await p.screenshot({ path: path.join(SHOTS, 'features-map-popup.png') });
  await p.locator('.map-popup a').click(); await p.waitForURL(`**/banesat/${listingId}`);
  await p.waitForSelector('.map-card .pin-price'); await p.waitForTimeout(1000);
  check('detail map: exact pin, price, street and area; says the owner provided it', /vendndodhjen e saktë të dhënë nga pronari/.test(await p.locator('.loc-note').innerText()) && /Rr\. Test 1, Dardania, Prishtina/.test(await p.locator('.loc-line').innerText()) && /321/.test(await p.locator('.loc-price').innerText()));
  const noPin = await open(null); await noPin.goto(`${BASE}/banesat/99`); await noPin.waitForSelector('.map-card .leaflet-container'); await noPin.waitForTimeout(800);
  check('listing without coordinates: city-level map, labelled approximate, no property pin', (await noPin.locator('.map-card .pin-price').count()) === 0 && /nuk ka dhënë vendndodhjen e saktë/.test(await noPin.locator('.loc-note').innerText()));
  const phone = await open(null, { width: 390, height: 844 });
  await phone.goto(`${BASE}/banesat?view=map&city=Prishtina`); await phone.waitForSelector('.pin-price'); await phone.waitForTimeout(800);
  check('phone: map view has no horizontal overflow', (await phone.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 1);

  const o = await open(owner);
  await o.goto(`${BASE}/pronari`); await o.waitForSelector('tr:has-text("ZZ test me pikë")');
  await o.locator('tr:has-text("ZZ test me pikë") button:has-text("Ndrysho")').click(); await o.waitForSelector('.map-picker .leaflet-tile-loaded'); await o.waitForTimeout(800);
  check('owner form: picker shows the saved point with a visible pin', /42\.65, 21\.16/.test(await o.locator('.modal').innerText()) && (await o.locator('.map-picker .pin-drop').evaluate((e) => e.getBoundingClientRect().width)) > 10);
  const box = await o.locator('.map-picker').boundingBox(); await o.mouse.click(box.x + box.width * 0.3, box.y + box.height * 0.4); await o.waitForTimeout(500);
  const moved = (await o.locator('.modal').innerText()).match(/Pika e zgjedhur: ([\d.]+), ([\d.]+)/);
  check('owner form: clicking the map moves the point', moved && (moved[1] !== '42.65' || moved[2] !== '21.16'));
  await o.click('.modal button:has-text("Hiq vendndodhjen")'); await o.click('.modal button:has-text("Ruaj")'); await o.waitForSelector('.toast:has-text("përditësua")');
  const cleared = (await call('GET', `/apartments/${listingId}`, owner.token)).data.apartment;
  check('owner form: removing the point stores NULL coordinates (never a guessed location)', cleared.latitude === null && cleared.longitude === null);

  const adm = await open(admin);
  await adm.goto(`${BASE}/admin`); await adm.click('[role=tab]:has-text("Njoftimet")'); await adm.waitForSelector('.source-line'); await adm.waitForTimeout(600);
  const pendingHrefs = await adm.locator('.source-line a').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  await adm.click('button:has-text("Të aprovuara")'); await adm.waitForSelector('.source-line'); await adm.waitForTimeout(600);
  const approvedHrefs = await adm.locator('.source-line a').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  await adm.click('button:has-text("Në pritje")'); await adm.waitForSelector('.source-line'); await adm.waitForTimeout(600);
  const hrefs = [...pendingHrefs, ...approvedHrefs];
  check('admin sees the source link of every researched listing (51 links across pending and approved)', hrefs.length === 51 && hrefs.every((h) => /^https:\/\/(domino-ks\.com|topia-ks\.com|www\.dirarealestate-ks\.com|ea-rks\.com|asr-ks\.com|mirlir\.com|www\.grandestate\.co)\//.test(h)), `${hrefs.length} links`);
  const row = adm.locator('tr:has(.source-line)').first();
  const rowId = Number((await row.locator('a.mini-apt').getAttribute('href')).split('/').pop());
  await row.locator('button:has-text("Apovo")').click(); await adm.waitForSelector('.toast.err:has-text("burim i jashtëm")');
  check('approving an unauthorised external listing is refused with a clear message', (await call('GET', `/apartments/${rowId}`, admin.token)).data.apartment.status === 'pending');
  await row.locator('select').first().selectOption('requested'); await adm.waitForSelector('.toast:has-text("Burimi u përditësua")');
  const requested = (await call('GET', '/admin/sources', admin.token)).data.sources.find((x) => x.apartment_id === rowId);
  check('admin can record that permission was requested (stored)', requested.listing_permission === 'requested');
  await call('PATCH', `/admin/sources/${rowId}`, admin.token, { listingPermission: 'none' });

  const r = await open(renter);
  const badge = async () => Number((await r.locator('.fav-link .badge-dot').first().innerText().catch(() => '0')) || 0);
  await call('DELETE', `/favorites/${listingId}`, renter.token);
  await r.goto(`${BASE}/banesat?q=ZZ+test`); await r.waitForSelector('.grid a.card'); await r.waitForTimeout(800);
  const before = await badge(); const heart = r.locator('.grid a.card').first().locator('.fav-btn');
  check('heart on an unsaved apartment is not pressed', (await heart.getAttribute('aria-pressed')) === 'false');
  toRestore.push(() => call('DELETE', `/favorites/${listingId}`, renter.token));
  await heart.click(); await r.waitForSelector('.toast:has-text("U ruajt")'); await r.waitForTimeout(400);
  check('saving: heart pressed and navbar count +1', (await heart.getAttribute('aria-pressed')) === 'true' && (await badge()) === before + 1, `${before} → ${await badge()}`);
  await r.reload(); await r.waitForSelector('.grid a.card'); await r.waitForTimeout(800);
  check('after refresh: still saved (heart and count)', (await r.locator('.grid a.card').first().locator('.fav-btn').getAttribute('aria-pressed')) === 'true' && (await badge()) === before + 1);
  const again = await open({ token: (await login('blerta.morina@example.com')).token, user: renter.user });
  await again.goto(`${BASE}/te-preferuarat`); await again.waitForSelector('.fav-item');
  check('after logging in again: still in Favorites', (await again.locator('.fav-item:has-text("ZZ test")').count()) === 1);
  await r.click('.fav-link'); await r.waitForURL('**/te-preferuarat'); await r.waitForSelector('.fav-item');
  check('navbar "Të preferuarat" opens the page with the saved apartments', (await r.locator('.fav-item:has-text("ZZ test")').count()) === 1);
  check('another account does not see it (private per user)', !(await call('GET', '/favorites', renter2.token)).data.favorites.some((f) => f.id === listingId));
  await r.locator('.fav-item:has-text("ZZ test") button:has-text("Hiq")').click(); await r.waitForSelector('.toast:has-text("U hoq")'); await r.waitForTimeout(400);
  check('removing from the page removes the card, lowers the count, and is stored', (await r.locator('.fav-item:has-text("ZZ test")').count()) === 0 && (await badge()) === before && !(await call('GET', '/favorites', renter.token)).data.favorites.some((f) => f.id === listingId));
  const empty = await open(renter); await empty.route('**/api/favorites', (rt) => rt.fulfill({ json: { favorites: [] } }));
  await empty.goto(`${BASE}/te-preferuarat`); await empty.waitForSelector('.empty-fav');
  check('empty state links to "explore apartments"', (await empty.locator('.empty-fav a[href="/banesat"]').count()) === 1);
  const anon = await open(null); await anon.goto(BASE); await anon.click('.fav-link'); await anon.waitForURL('**/kycu');
  check('Favorites for a visitor leads to login', anon.url().endsWith('/kycu'));
} catch (e) {
  results.push([false, `unexpected error: ${e.message.split('\n')[0]}`]);
} finally {
  const left = [];
  for (const undo of toRestore) await undo().catch((e) => left.push(`favourite (${e.message})`));
  for (const id of fixtureIds) { const d = await call('DELETE', `/apartments/${id}`, admin.token).catch(() => ({ status: 0 })); if (d.status !== 204) left.push(`listing #${id}`); }
  if (listingId && admin) { const d = await call('DELETE', `/apartments/${listingId}`, admin.token).catch(() => ({ status: 0 })); if (d.status !== 204) left.push(`listing #${listingId}`); }
  results.push([!left.length, left.length ? `cleanup INCOMPLETE, remove manually: ${left.join(', ')}` : 'cleanup: temporary listing deleted, favourites restored']);
  await browser.close();
}
for (const [ok, name] of results) console.log(`${ok ? '✔' : '✘'} ${name}`);
const failed = results.filter((x) => !x[0]).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
if (failed) process.exitCode = 1;
