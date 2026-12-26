import { describe, expect, test } from 'vitest';
import sq from './locales/sq/translation.json';
import en from './locales/en/translation.json';
import de from './locales/de/translation.json';

const { default: i18n, LANGUAGES, detectLanguage, localeOf, setLanguage } = await import('./i18n');
const { translateDetails, translateMessage } = await import('./apiErrors');
const { money, money2, num, monthLabel, bedroomsLabel, dateFmt, typeLabel, statusLabel, roleLabel, cityName, TYPES } = await import('./format');

const bundles = { sq, en, de };

const keysOf = (obj, prefix = '') => Object.entries(obj).flatMap(([k, v]) => (v && typeof v === 'object' ? keysOf(v, `${prefix}${k}.`) : [`${prefix}${k}`]));
const baseKey = (k) => k.replace(/_(zero|one|two|few|many|other)$/, '');


describe('format helpers', () => {
  test('money formats EUR and handles null', async () => {
    await setLanguage('en');
    expect(money(450)).toMatch(/450/);
    expect(money(450)).toMatch(/€/);
    expect(money(null)).toBe('—');
    expect(money2(12.5)).toMatch(/12[.,]50/);
  });
  test('prices stay in EUR in every language and follow the locale', async () => {
    for (const { code } of LANGUAGES) {
      await setLanguage(code);
      expect(money(1200)).toMatch(/€/);
      expect(money(1200)).toMatch(/1\D?200/);
    }
    await setLanguage('de');
    expect(money2(1234.5)).toMatch(/^1\.234,50\s€$/);
    await setLanguage('en');
    expect(money2(1234.5)).toBe('€1,234.50');
  });
  test('num, month and date labels follow the language', async () => {
    await setLanguage('en');
    expect(num(null)).toBe('—');
    expect(monthLabel('2026-03')).toMatch(/Mar/);
    expect(monthLabel('2026-03')).toMatch(/26/);
    await setLanguage('de');
    expect(monthLabel('2026-12')).toMatch(/Dez/);
    expect(dateFmt('2026-03-05 10:00:00')).toMatch(/2026/);
    expect(dateFmt(null)).toBe('—');
  });
  test('labels are translated and complete in every language', async () => {
    for (const { code } of LANGUAGES) {
      await setLanguage(code);
      for (const t of TYPES) expect(typeLabel(t)).toBe(bundles[code].type[t]);
      for (const s of ['pending', 'approved', 'rejected', 'accepted', 'cancelled']) expect(statusLabel(s)).toBe(bundles[code].status[s]);
      for (const r of ['renter', 'owner', 'admin']) expect(roleLabel(r)).toBe(bundles[code].role[r]);
      expect(bedroomsLabel(0)).toBe(bundles[code].rooms.studioShort);
      expect(bedroomsLabel(3)).toMatch(/3/);
    }
    await setLanguage('sq');
    expect(typeLabel('house')).toBe('Shtëpi');
    expect(bedroomsLabel(3)).toBe('3 dhoma');
  });
  test('city names use exonyms where defined and fall back to the original', async () => {
    await setLanguage('en');
    expect(cityName('Prishtina')).toBe('Pristina');
    expect(cityName('Fushë Kosovë')).toBe('Fushë Kosovë');
    await setLanguage('sq');
    expect(cityName('Prishtina')).toBe('Prishtina');
  });
});

describe('translation bundles', () => {
  const reference = new Set(keysOf(sq).map(baseKey));
  for (const code of ['en', 'de']) {
    test(`${code} has exactly the same keys as sq`, () => {
      const own = new Set(keysOf(bundles[code]).map(baseKey));
      const missing = [...reference].filter((k) => !own.has(k) && !k.startsWith('cities.'));
      const extra = [...own].filter((k) => !reference.has(k) && !k.startsWith('cities.'));
      expect(missing).toEqual([]);
      expect(extra).toEqual([]);
    });
    test(`${code} keeps interpolation placeholders and has no empty values`, () => {
      const flat = (o) => Object.fromEntries(keysOf(o).map((k) => [k, k.split('.').reduce((a, p) => a[p], o)]));
      const a = flat(sq); const b = flat(bundles[code]);
      for (const [k, v] of Object.entries(b)) {
        expect(String(v).trim().length).toBeGreaterThan(0);
        const base = baseKey(k);
        const refKey = Object.keys(a).find((x) => baseKey(x) === base && (x === k || !/_(zero|one|other)$/.test(k)));
        if (!refKey) continue;
        const ph = (s) => (String(s).match(/\{\{\s*\w+\s*\}\}/g) || []).map((x) => x.replace(/\s/g, '')).sort().join(',');
        if (!/_(zero|one|other)$/.test(k)) expect(ph(v)).toBe(ph(a[refKey]));
      }
    });
  }
  test('placeholders never use option names reserved by i18next', () => {
    const reserved = ['lng', 'lngs', 'ns', 'defaultValue', 'context', 'replace', 'ordinal', 'returnObjects', 'joinArrays'];
    for (const [code, b] of Object.entries(bundles)) {
      for (const [key, value] of Object.entries(Object.fromEntries(keysOf(b).map((k) => [k, k.split('.').reduce((a, p) => a[p], b)])))) {
        const names = (String(value).match(/\{\{\s*(\w+)\s*\}\}/g) || []).map((x) => x.replace(/[{}\s]/g, ''));
        expect(names.filter((n) => reserved.includes(n)), `${code}:${key}`).toEqual([]);
      }
    }
  });
  test('the exact Albanian slogan and footer text are kept', () => {
    expect(sq.slogan).toBe('Më shumë se një pronë, një mundësi e re.');
    expect(sq.footer.aboutText).toBe('Në SYSTEM REAL ESTATE, çdo pronë përfaqëson më shumë se një hapësirë – ajo është një mundësi, një investim dhe një vizion për të ardhmen. Përmes një qasjeje profesionale dhe shërbimit të dedikuar, synojmë të krijojmë standarde të qëndrueshme në tregun imobiliar.');
  });
});

describe('language selection', () => {
  const store = {};
  const setup = (langs, search = '') => {
    for (const k of Object.keys(store)) delete store[k];
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } } });
    Object.defineProperty(globalThis, 'navigator', { configurable: true, writable: true, value: { languages: langs, language: langs[0] } });
    globalThis.window = { location: { search, href: `http://x/${search}`, pathname: '/', hash: '' }, history: { state: null, replaceState() {} } };
  };
  test('detects a supported browser language, otherwise Albanian', () => {
    setup(['de-AT', 'en']);
    expect(detectLanguage()).toBe('de');
    setup(['xx-YY', 'de-CH']);
    expect(detectLanguage()).toBe('de');
    setup(['tr-TR', 'fr-FR', 'it-IT']);
    expect(detectLanguage()).toBe('sq');
    setup(['ja-JP', 'zh']);
    expect(detectLanguage()).toBe('sq');
    setup(['sq-AL']);
    expect(detectLanguage()).toBe('sq');
  });
  test('a stored manual choice always beats the browser language', () => {
    setup(['de-DE']);
    store.sre_lang = 'en';
    expect(detectLanguage()).toBe('en');
    store.sre_lang = 'tr';
    expect(detectLanguage()).toBe('de');
    store.sre_lang = 'klingon';
    expect(detectLanguage()).toBe('de');
  });
  test('an explicit ?lang= link counts as a manual choice and is remembered', () => {
    setup(['de-DE'], '?lang=en');
    expect(detectLanguage()).toBe('en');
    expect(store.sre_lang).toBe('en');
  });
  test('setLanguage persists and ignores unsupported codes', async () => {
    setup(['sq']);
    await setLanguage('de');
    expect(i18n.language).toBe('de');
    expect(store.sre_lang).toBe('de');
    await setLanguage('fr');
    expect(i18n.language).toBe('de');
    expect(store.sre_lang).toBe('de');
    expect(localeOf('de')).toBe('de-DE');
    expect(localeOf('fr')).toBe('sq-AL');
    expect(LANGUAGES.map((l) => l.code)).toEqual(['sq', 'en', 'de']);
  });
});

describe('API error translation', () => {
  test('known server messages are translated, unknown ones pass through', async () => {
    await setLanguage('en');
    expect(translateMessage('Email ose fjalëkalim i pasaktë.')).toBe('Incorrect email or password.');
    expect(translateMessage('Ky email është i regjistruar tashmë.')).toBe('This email is already registered.');
    expect(translateMessage('Mesazh i panjohur')).toBe('Mesazh i panjohur');
    expect(translateMessage('Rezervimi me status "accepted" nuk mund të ndryshohet.')).toBe('A reservation with status "Accepted" cannot be changed.');
    await setLanguage('de');
    expect(translateMessage('Fjalëkalimi duhet të përmbajë numra.')).toBe('Das Passwort muss Zahlen enthalten.');
  });
  test('validation details become localized field messages', async () => {
    await setLanguage('de');
    const out = translateDetails([{ field: 'password', message: 'Fjalëkalimi duhet të ketë të paktën 8 karaktere.' }, { field: 'email', message: 'Invalid email address' }]);
    expect(out).toContain('mindestens 8 Zeichen');
    expect(out).toContain('E-Mail');
  });
});
