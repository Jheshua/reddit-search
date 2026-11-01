// Translation engine. To add a language, create a file in ./languages and register it below.

import en from './languages/en.js';
import es from './languages/es.js';
import pt from './languages/pt.js';
import de from './languages/de.js';

export const LANGUAGES = { en, es, pt, de };

// Values available to every translation, e.g. {arctic} in the footer
const SHARED_PARAMS = {
  arctic: '<a href="https://arctic-shift.photon-reddit.com/" target="_blank" rel="noopener">Arctic Shift</a>',
};

let current = 'en';
try {
  const saved = localStorage.getItem('lang');
  if (LANGUAGES[saved]) current = saved;
} catch {}

export const getLanguage = () => current;

export function setLanguage(code, { persist = true } = {}) {
  if (!LANGUAGES[code]) return;
  current = code;
  if (persist) {
    try { localStorage.setItem('lang', code); } catch {}
  }
}

export function t(key, params = {}) {
  const text = LANGUAGES[current][key] ?? LANGUAGES.en[key] ?? key;
  const values = { ...SHARED_PARAMS, ...params };
  return text.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '');
}

// Fills every element marked with data-i18n, data-i18n-html or data-i18n-placeholder
export function translatePage() {
  document.documentElement.lang = current;
  document.title = t('pageTitle');
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  document.querySelectorAll('[data-i18n-html]').forEach(el => el.innerHTML = t(el.dataset.i18nHtml));
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => el.placeholder = t(el.dataset.i18nPlaceholder));
}
