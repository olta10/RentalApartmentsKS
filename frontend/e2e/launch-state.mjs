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

const browser = await chromium.launch({ executablePath: exe, headless: true });
try {
  const login = await call('POST', '/auth/login', null, { email: 'admin@rental-ks.example', password: 'Password123!' });
  const admin = login.data;
  const sources = (await call('GET', '/admin/sources', admin.token)).data.sources;
  const researchIds = sources.map((s) => s.apartment_id);
  const pending = (await call('GET', '/admin/apartments?status=pending&limit=100', admin.token)).data.apartments;
  const approved = (await call('GET', '/admin/apartments?status=approved&limit=100', admin.token)).data.apartments;

  const list = (await call('GET', '/apartments?limit=48')).data;
  check('public API lists no apartments while nothing is authorised and confirmed', list.pagination.total === 0 && list.apartments.length === 0);
  check('public cities report no available listings', (await call('GET', '/cities')).data.cities.every((c) => c.apartment_count === 0));
  const stats = (await call('GET', '/analytics/public')).data;
  check('public numbers are all zero', stats.apartments === 0 && stats.bedrooms.length === 0 && stats.types.length === 0);
  check('researched listings exist for review and are not public', researchIds.length >= 1 && (await Promise.all(researchIds.map(async (id) => (await call('GET', `/apartments/${id}`)).status))).every((s) => s === 404), `${researchIds.length} records`);
  check('demo listings are kept but hidden from visitors', approved.some((a) => a.is_demo === 1) && (await call('GET', `/apartments/${approved.find((a) => a.is_demo === 1).id}`)).status === 404);
  check('admin still sees the researched listings in the pending queue, with no photographs', researchIds.every((id) => pending.some((a) => a.id === id && a.cover === null)));

  const p = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'sq-AL' })).newPage();
  await p.goto(BASE); await p.waitForSelector('.hero h1'); await p.waitForSelector('.empty-home'); await p.waitForTimeout(600);
  check('homepage shows an honest empty state with a call to action', /Aktualisht nuk ka njoftime aktive/.test(await p.locator('.empty-home').innerText()) && (await p.locator('.empty-home a[href="/regjistrohu?role=owner"]').count()) === 1);
  check('homepage hides the room, city and type sections and the statistics when there is nothing to show', (await p.locator('#rooms-h, #cities-h, #types-h, .hero-stats').count()) === 0);
  check('homepage keeps the hero, search and closing call to action', (await p.locator('.hero h1').innerText()).trim() === 'Më shumë se një pronë, një mundësi e re.' && (await p.locator('.search-card').count()) === 1 && (await p.locator('.cta').count()) === 1);
  await p.goto(`${BASE}/banesat`); await p.waitForSelector('.empty'); check('listing page shows its empty state', /Nuk u gjet asnjë banesë/.test(await p.locator('.empty').innerText()));
  await p.goto(`${BASE}/banesat?view=map`); await p.waitForSelector('.empty'); check('map view shows its empty state instead of an empty map', (await p.locator('.map').count()) === 0);
  await p.goto(`${BASE}/banesat/${researchIds[0]}`); await p.waitForSelector('h2'); check('a direct link to a researched listing says it was not found', /Banesa nuk u gjet/.test(await p.locator('main').innerText()));
  const footerLinks = await p.locator('.footer a').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  check('footer carries the contact details and Instagram on every page', footerLinks.length === 4 && footerLinks.includes('https://www.instagram.com/system.realestate/') && footerLinks.includes('tel:+38344673304') && footerLinks.includes('mailto:system.realestate10@gmail.com'));
} catch (e) {
  results.push([false, `unexpected error: ${e.message.split('\n')[0]}`]);
} finally {
  await browser.close();
}
for (const [ok, name] of results) console.log(`${ok ? '✔' : '✘'} ${name}`);
const failed = results.filter((x) => !x[0]).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
if (failed) process.exitCode = 1;
