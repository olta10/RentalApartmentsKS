import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import sq from './locales/sq/translation.json';
import en from './locales/en/translation.json';
import de from './locales/de/translation.json';
import tr from './locales/tr/translation.json';
import fr from './locales/fr/translation.json';
import itLocale from './locales/it/translation.json';

export const LANGUAGES = [
  { code: 'sq', name: 'Shqip', locale: 'sq-AL' },
  { code: 'en', name: 'English', locale: 'en-GB' },
  { code: 'de', name: 'Deutsch', locale: 'de-DE' },
  { code: 'tr', name: 'Türkçe', locale: 'tr-TR' },
  { code: 'fr', name: 'Français', locale: 'fr-FR' },
  { code: 'it', name: 'Italiano', locale: 'it-IT' },
];
export const DEFAULT_LANGUAGE = 'sq';
export const LANGUAGE_KEY = 'sre_lang';

const supported = (code) => LANGUAGES.find((l) => l.code === code)?.code || null;
const base = (tag) => String(tag || '').toLowerCase().split(/[-_]/)[0];

const readStored = () => { try { return supported(localStorage.getItem(LANGUAGE_KEY)); } catch { return null; } };
const writeStored = (code) => { try { localStorage.setItem(LANGUAGE_KEY, code); } catch { return; } };

export function detectLanguage() {
  const fromUrl = typeof window !== 'undefined' ? supported(new URLSearchParams(window.location.search).get('lang')) : null;
  if (fromUrl) {
    writeStored(fromUrl);
    const clean = new URL(window.location.href);
    clean.searchParams.delete('lang');
    window.history.replaceState(window.history.state, '', clean.pathname + clean.search + clean.hash);
    return fromUrl;
  }
  const stored = readStored();
  if (stored) return stored;
  const preferred = typeof navigator !== 'undefined' ? (navigator.languages?.length ? navigator.languages : [navigator.language]) : [];
  for (const tag of preferred) { const code = supported(base(tag)); if (code) return code; }
  return DEFAULT_LANGUAGE;
}

export const localeOf = (code = i18n.language) => LANGUAGES.find((l) => l.code === code)?.locale || 'sq-AL';

export function setLanguage(code) {
  const next = supported(code);
  if (!next) return Promise.resolve();
  writeStored(next);
  return i18n.changeLanguage(next);
}

function syncDocument(code) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.lang = code;
  root.dir = 'ltr';
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', i18n.t('meta.description'));
  const og = document.querySelector('meta[property="og:locale"]');
  if (og) og.setAttribute('content', localeOf(code).replace('-', '_'));
}

i18n.use(initReactI18next).init({
  resources: {
    sq: { translation: sq }, en: { translation: en }, de: { translation: de },
    tr: { translation: tr }, fr: { translation: fr }, it: { translation: itLocale },
  },
  lng: detectLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: LANGUAGES.map((l) => l.code),
  interpolation: { escapeValue: false },
  returnNull: false,
  showSupportNotice: false,
  react: { useSuspense: false },
});

syncDocument(i18n.language);
i18n.on('languageChanged', syncDocument);

export default i18n;
