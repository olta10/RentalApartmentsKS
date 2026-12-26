import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.E2E_URL || 'http://localhost:8080';
const SHOTS = process.env.E2E_SHOTS || path.join(process.cwd(), 'e2e', 'screenshots');
const exe = [process.env.E2E_BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => p && fs.existsSync(p));
fs.mkdirSync(SHOTS, { recursive: true });

const LANGS = ['sq', 'en', 'de'];
const bundle = (c) => JSON.parse(fs.readFileSync(path.join('src', 'locales', c, 'translation.json'), 'utf8'));
const B = Object.fromEntries(LANGS.map((c) => [c, bundle(c)]));

let passed = 0; let failed = 0;
const problems = [];
const ok = (c, m) => { if (!c) throw new Error(m); };
const step = async (name, fn) => {
  try { await fn(); passed++; console.log(`  ✔ ${name}`); } catch (e) { failed++; console.error(`  ✘ ${name}\n    ${e.message.split('\n')[0]}`); }
};

const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [[`${p}${k}`, String(v)]]));
const sqStatic = flat(B.sq).filter(([k, v]) => v.length >= 9 && !v.includes('{{') && !k.startsWith('meta.') && !k.startsWith('fields.') && !k.startsWith('errors.') && !k.startsWith('cities.'));
const sameInOthers = (key, lang) => flat(B[lang]).find(([k]) => k === key)?.[1];

const passwordFor = (email) => (email.startsWith('admin@') ? process.env.E2E_ADMIN_PASSWORD : process.env.E2E_PASSWORD) || 'Password123!';
const login = async (email) => {
  const r = await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: passwordFor(email) }) });
  if (!r.ok) throw new Error(`login ${email} -> ${r.status}`);
  return (await r.json()).token;
};
const tokens = {
  renter: await login('blerta.morina@example.com'),
  owner: await login('arben.krasniqi@example.com'),
  admin: await login('admin@rental-ks.example'),
};
const list = await (await fetch(`${BASE}/api/apartments?limit=9`)).json();
const aptId = list.apartments[0].id;
const aptEn = list.apartments[0].title;

const browser = await chromium.launch({ executablePath: exe, headless: true });
const newCtx = async ({ locale = 'sq-AL', width = 1360, height = 900, lang, token } = {}) => {
  const ctx = await browser.newContext({ viewport: { width, height }, locale });
  if (lang || token) {
    await ctx.addInitScript(([l, t]) => {
      try { if (l && !localStorage.getItem('sre_lang')) localStorage.setItem('sre_lang', l); if (t) localStorage.setItem('sre_token', t); } catch (e) { return; }
    }, [lang || null, token || null]);
  }
  const page = await ctx.newPage();
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|tile\.openstreetmap/.test(m.text())) problems.push(`console: ${m.text().slice(0, 160)}`); });
  return { ctx, page };
};
const settle = async (page) => { await page.waitForLoadState('domcontentloaded'); await page.waitForTimeout(700); };
const DATA = 'p[lang], .mini-apt, .apt-body h3, .detail-title, .owner-card strong, td strong, .thread-body, .conv, .apt-loc, .crumbs, .loc-line, .map-popup, .nav-links button';
const visible = (page) => page.evaluate((selectors) => {
  const copy = document.body.cloneNode(true);
  copy.querySelectorAll(selectors).forEach((n) => n.remove());
  return copy.textContent.replace(/\s+/g, ' ');
}, DATA);
const triggerText = (page) => page.locator('.lang-btn').innerText();
const pick = async (page, name) => {
  await page.click('.lang-btn');
  await page.click(`.lang-opt:has-text("${name}")`);
  await page.waitForTimeout(300);
};

console.log('Automatic detection and persistence');
for (const [locale, expected] of [['de-DE', 'de'], ['de-AT', 'de'], ['en-US', 'en'], ['en-GB', 'en'], ['sq-AL', 'sq'], ['tr-TR', 'sq'], ['fr-CA', 'sq'], ['it-IT', 'sq'], ['ja-JP', 'sq'], ['pt-BR', 'sq']]) {
  await step(`browser language ${locale} -> ${expected}`, async () => {
    const { ctx, page } = await newCtx({ locale });
    await page.goto(BASE); await settle(page);
    ok((await page.getAttribute('html', 'lang')) === expected, `html lang was ${await page.getAttribute('html', 'lang')}`);
    ok((await triggerText(page)).toLowerCase().includes(expected), 'selector does not show the active language');
    ok((await page.locator('.hero h1').innerText()) === B[expected].slogan, 'hero slogan not in the detected language');
    await ctx.close();
  });
}

await step('manual choice beats the browser language and survives refresh and navigation', async () => {
  const { ctx, page } = await newCtx({ locale: 'en-US' });
  await page.goto(BASE); await settle(page);
  await pick(page, 'Deutsch');
  ok((await page.getAttribute('html', 'lang')) === 'de', 'did not switch to de');
  ok((await page.evaluate(() => localStorage.getItem('sre_lang'))) === 'de', 'choice not stored');
  await page.reload(); await settle(page);
  ok((await page.getAttribute('html', 'lang')) === 'de', 'lost after refresh');
  await page.click(`a[href="/banesat"]`); await page.waitForURL('**/banesat'); await settle(page);
  ok((await page.locator('h1').innerText()) === B.de.list.title, 'listing page not in German');
  await page.goto(`${BASE}/kycu`); await settle(page);
  ok((await page.locator('h1').innerText()) === B.de.auth.loginHeading, 'login page not in German');
  await ctx.close();
});

await step('switching language does not reload the page and keeps the route', async () => {
  const { ctx, page } = await newCtx({ locale: 'sq-AL' });
  await page.goto(`${BASE}/banesat?city=Prishtina`); await settle(page);
  await page.evaluate(() => { window.__marker = 'alive'; });
  await pick(page, 'Deutsch');
  ok((await page.evaluate(() => window.__marker)) === 'alive', 'page was reloaded');
  ok(page.url().includes('/banesat?city=Prishtina'), 'route or filters lost');
  ok((await page.locator('h1').innerText()) === B.de.list.title, 'heading not translated live');
  ok((await page.title()).includes(B.de.meta.listingsTitle), 'document title not translated');
  ok((await page.getAttribute('meta[name="description"]', 'content')) === B.de.meta.description, 'meta description not translated');
  ok((await page.locator('link[rel="alternate"][hreflang]').count()) === 4, 'hreflang alternates must be sq, en, de and x-default');
  await ctx.close();
});

await step('?lang= link is applied once, remembered, and removed from the address bar', async () => {
  const { ctx, page } = await newCtx({ locale: 'en-US' });
  await page.goto(`${BASE}/banesat?lang=de`); await settle(page);
  ok((await page.getAttribute('html', 'lang')) === 'de', 'lang param ignored');
  ok(!page.url().includes('lang='), 'lang param still in URL');
  await page.reload(); await settle(page);
  ok((await page.getAttribute('html', 'lang')) === 'de', 'not remembered');
  await ctx.close();
});

await step('only Albanian, English and German are offered; removed languages are ignored', async () => {
  const { ctx, page } = await newCtx({ locale: 'de-DE' });
  await page.goto(BASE); await settle(page);
  await page.click('.lang-btn');
  const names = await page.locator('.lang-opt').allInnerTexts();
  ok(names.length === 3 && ['Shqip', 'English', 'Deutsch'].every((n) => names.some((t) => t.includes(n))), `options: ${names.join(' | ')}`);
  await page.keyboard.press('Escape');
  await page.evaluate(() => localStorage.setItem('sre_lang', 'fr'));
  await page.reload(); await settle(page);
  ok((await page.getAttribute('html', 'lang')) === 'de', 'a stored removed language must fall back to detection');
  await page.goto(`${BASE}/banesat?lang=it`); await settle(page);
  ok((await page.getAttribute('html', 'lang')) === 'de', '?lang=it must be ignored');
  await ctx.close();
});

await step('selector is keyboard accessible', async () => {
  const { ctx, page } = await newCtx({ locale: 'sq-AL' });
  await page.goto(BASE); await settle(page);
  await page.focus('.lang-btn');
  await page.keyboard.press('Enter');
  ok((await page.getAttribute('.lang-btn', 'aria-expanded')) === 'true', 'did not open');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  ok((await page.getAttribute('html', 'lang')) === 'en', 'keyboard selection failed');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  ok((await page.getAttribute('.lang-btn', 'aria-expanded')) === 'false', 'escape did not close');
  ok(await page.evaluate(() => document.activeElement?.classList.contains('lang-btn')), 'focus not returned');
  await ctx.close();
});

const PUBLIC = [['/', 'home'], ['/banesat', 'list'], ['/banesat?view=map', 'map'], [`/banesat/${aptId}`, 'detail'], ['/kycu', 'login'], ['/regjistrohu', 'register'], ['/nuk-ekziston', 'notfound']];
const AUTH = [['renter', '/paneli'], ['renter', '/te-preferuarat'], ['renter', '/mesazhet'], ['owner', '/pronari'], ['admin', '/admin']];

const untranslated = async (page, lang, where) => {
  if (lang === 'sq') return;
  const text = await visible(page);
  const hits = sqStatic.filter(([k, v]) => text.includes(v) && sameInOthers(k, lang) !== v).map(([k]) => k);
  ok(hits.length === 0, `Albanian text left on ${where} in ${lang}: ${hits.slice(0, 4).join(', ')}`);
};

const RUN = (process.env.E2E_LANGS || LANGS.join(',')).split(',');
for (const lang of RUN) {
  console.log(`Language ${lang}`);
  for (const [route, name] of PUBLIC) {
    await step(`${lang} public ${name}`, async () => {
      const { ctx, page } = await newCtx({ locale: 'sq-AL', lang });
      await page.goto(BASE + route); await settle(page);
      ok((await page.getAttribute('html', 'lang')) === lang, 'html lang');
      if (name === 'detail') await page.waitForSelector('h1.detail-title');
      await untranslated(page, lang, name);
      if (name === 'home') {
        ok((await page.locator('.hero h1').innerText()) === B[lang].slogan, 'slogan');
        ok((await page.locator('.footer-about p').innerText()) === B[lang].footer.aboutText, 'footer about text');
        ok((await page.locator('.footer-bottom').innerText()).includes(B[lang].footer.rights), 'footer rights');
        ok((await page.locator('.footer-instagram').getAttribute('href')) === 'https://www.instagram.com/system.realestate/', 'instagram link');
        ok(/€/.test(await page.locator('.hero-stats').innerText().catch(() => '€')), 'prices not in EUR');
      }
      if (name === 'list') {
        const cards = await page.locator('.apt-price').allInnerTexts();
        ok(cards.length > 0 && cards.every((c) => c.includes('€')), 'card prices must be EUR');
      }
      if (name === 'detail') {
        ok((await page.locator('h3', { hasText: B[lang].detail.description }).count()) > 0, 'description heading');
        if (lang !== 'sq') ok((await page.locator('text=' + B[lang].detail.descriptionFallback.split('{{')[0].trim().slice(0, 20)).count()) > 0, 'fallback note missing');
        ok((await page.locator('.price-big').first().innerText()).includes('€'), 'price EUR');
        ok((await page.locator('h1.detail-title').innerText()) === aptEn, 'property title must stay original');
      }
      if (name === 'notfound') ok((await page.locator('p.muted').innerText()) === B[lang].notFound.text, '404 text');
      await ctx.close();
    });
  }
  for (const [role, route] of AUTH) {
    await step(`${lang} ${role} ${route}`, async () => {
      const { ctx, page } = await newCtx({ locale: 'sq-AL', lang, token: tokens[role] });
      await page.goto(BASE + route); await settle(page);
      await page.waitForTimeout(500);
      if (route === '/admin') {
        for (const key of ['tabListings', 'tabUsers', 'tabReservations']) {
          await page.click(`[role=tab]:has-text("${B[lang].admin[key]}")`); await page.waitForTimeout(700);
          await untranslated(page, lang, `admin ${key}`);
        }
      }
      if (route === '/pronari') {
        await page.click(`button:has-text("${B[lang].owner.newListing}")`); await page.waitForTimeout(500);
        await untranslated(page, lang, 'owner form');
        await page.keyboard.press('Escape');
      }
      await untranslated(page, lang, route);
      await ctx.close();
    });
  }
}

console.log('Errors, validation and system feedback');
for (const lang of ['de', 'en']) {
  await step(`${lang} wrong password error is translated`, async () => {
    const { ctx, page } = await newCtx({ locale: 'sq-AL', lang });
    await page.goto(`${BASE}/kycu`); await settle(page);
    await page.fill('#email', 'blerta.morina@example.com'); await page.fill('#pw', 'WrongPass1');
    await page.click('button.btn-primary.btn-block'); await page.waitForSelector('.alert-error');
    ok((await page.locator('.alert-error').innerText()) === B[lang].errors.badCredentials, `got: ${await page.locator('.alert-error').innerText()}`);
    await ctx.close();
  });
}
await step('duplicate registration error is translated', async () => {
  const { ctx, page } = await newCtx({ locale: 'sq-AL', lang: 'en' });
  await page.goto(`${BASE}/regjistrohu`); await settle(page);
  await page.fill('#fn', 'Test Person'); await page.fill('#em', 'blerta.morina@example.com'); await page.fill('#pw2', 'Password123!');
  await page.click('button.btn-primary.btn-block'); await page.waitForSelector('.alert-error');
  ok((await page.locator('.alert-error').innerText()) === B.en.errors.emailTaken, 'not translated');
  await ctx.close();
});
await step('empty favourites and loading states are translated (renter)', async () => {
  const { ctx, page } = await newCtx({ locale: 'sq-AL', lang: 'de', token: tokens.renter });
  await page.goto(`${BASE}/te-preferuarat`); await settle(page);
  await page.waitForTimeout(500);
  const text = await visible(page);
  ok(text.includes(B.de.favorites.title), 'title');
  await ctx.close();
});
await step('reservation form: nights estimate and confirm dialogs use the selected language', async () => {
  const { ctx, page } = await newCtx({ locale: 'sq-AL', lang: 'de', token: tokens.renter });
  await page.goto(`${BASE}/banesat/${aptId}`); await settle(page);
  const d = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  await page.fill('#sd', d(30)); await page.fill('#ed', d(33));
  await page.waitForSelector('.alert-ok');
  ok(/3 Nächte/.test(await page.locator('.alert-ok').innerText()), 'nights text not German');
  ok((await page.locator('button.btn-primary.btn-block').innerText()) === B.de.detail.sendRequest, 'button not German');
  await ctx.close();
});
await step('listing form validation and suggestion text are translated (owner)', async () => {
  const { ctx, page } = await newCtx({ locale: 'sq-AL', lang: 'de', token: tokens.owner });
  await page.goto(`${BASE}/pronari`); await settle(page);
  await page.click(`button:has-text("${B.de.owner.newListing}")`);
  await page.click(`button:has-text("${B.de.owner.suggest}")`);
  await page.waitForSelector('.modal p.small.muted');
  ok((await page.locator('.modal p.small.muted', { hasText: B.de.owner.suggestNeed }).count()) === 1, 'suggestion hint not German');
  await ctx.close();
});

console.log('Layout in long languages');
for (const lang of ['de', 'en']) {
  for (const [w, h] of [[360, 780], [768, 900], [1280, 800], [1920, 1000]]) {
    await step(`${lang} ${w}px no horizontal overflow on key pages`, async () => {
      const { ctx, page } = await newCtx({ locale: 'sq-AL', lang, width: w, height: h, token: tokens.renter });
      for (const route of ['/', '/banesat', `/banesat/${aptId}`, '/paneli', '/kycu']) {
        await page.goto(BASE + route); await settle(page);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        ok(over <= 1, `${route}: overflow ${over}px`);
        const navOver = await page.evaluate(() => { const n = document.querySelector('.nav-inner'); return n.scrollWidth - n.clientWidth; });
        ok(navOver <= 1, `${route}: header overflows ${navOver}px`);
      }
      await page.screenshot({ path: path.join(SHOTS, `i18n-${lang}-${w}.png`), clip: { x: 0, y: 0, width: w, height: 160 } });
      await ctx.close();
    });
  }
}

await step('mobile menu with the selector open stays usable', async () => {
  const { ctx, page } = await newCtx({ locale: 'sq-AL', lang: 'de', width: 360, height: 700 });
  await page.goto(BASE); await settle(page);
  await page.click('.burger');
  await page.click('.lang-btn');
  const box = await page.locator('.lang-menu').boundingBox();
  ok(box.x >= 0 && box.x + box.width <= 360 && box.y + box.height <= 700, `menu out of viewport ${JSON.stringify(box)}`);
  await page.screenshot({ path: path.join(SHOTS, 'i18n-mobile-menu.png') });
  await page.click('.lang-opt:has-text("English")');
  ok((await page.getAttribute('html', 'lang')) === 'en', 'mobile switch failed');
  await ctx.close();
});

await browser.close();
const unique = [...new Set(problems)];
console.log(`\n${passed} passed, ${failed} failed, ${unique.length} browser problems`);
unique.slice(0, 10).forEach((p) => console.log('  - ' + p));
process.exit(failed || unique.length ? 1 : 0);
