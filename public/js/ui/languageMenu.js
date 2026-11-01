// Language picker button in the top-right corner

import { LANGUAGES, getLanguage } from '../i18n/i18n.js';
import { $ } from '../utils/dom.js';

export function renderLanguageMenu() {
  const lang = getLanguage();
  $('langCode').textContent = lang.toUpperCase();
  $('langMenu').innerHTML = Object.entries(LANGUAGES).map(([code, l]) =>
    `<li><button type="button" data-lang="${code}" class="${code === lang ? 'current' : ''}">${l.name}<small>${code.toUpperCase()}</small></button></li>`
  ).join('');
}

function toggleMenu(force) {
  const open = $('langMenu').classList.toggle('open', force);
  $('langBtn').setAttribute('aria-expanded', open);
}

export function initLanguageMenu(onSelect) {
  $('langBtn').addEventListener('click', e => { e.stopPropagation(); toggleMenu(); });
  $('langMenu').addEventListener('click', e => {
    const btn = e.target.closest('[data-lang]');
    if (btn) { onSelect(btn.dataset.lang); toggleMenu(false); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.lang')) toggleMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });
}
