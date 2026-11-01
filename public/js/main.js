// Entry point: wires the search form, tabs and language menu together

import { state } from './state.js';
import { $ } from './utils/dom.js';
import { t, setLanguage, translatePage } from './i18n/i18n.js';
import { fetchPage, PAGE_SIZE } from './api/arcticShift.js';
import { AppError } from './api/errors.js';
import { renderResults, renderNotice } from './ui/results.js';
import { renderLanguageMenu, initLanguageMenu } from './ui/languageMenu.js';
import { startStarfield } from './background/starfield.js';

// --- Form and URL ---

const clean = (v, prefix) => v.trim().replace(new RegExp(`^/?${prefix}/`, 'i'), '');

function readForm() {
  return {
    subreddit: clean($('subreddit').value, 'r'),
    author: clean($('author').value, 'u'),
    keywords: $('keywords').value.trim(),
    after: $('after').value,
    before: $('before').value,
    sort: $('sort').value,
    in: $('in').value,
  };
}

function fillForm(q) {
  $('subreddit').value = q.subreddit || '';
  $('author').value = q.author || '';
  $('keywords').value = q.keywords || '';
  $('after').value = q.after || '';
  $('before').value = q.before || '';
  $('sort').value = q.sort || 'desc';
  $('in').value = q.in === 'query' ? 'query' : 'title';
  if (q.after || q.before || q.sort === 'asc' || q.in === 'query') toggleMore(true);
}

// Keeps the current search in the URL so it can be shared
function syncUrl() {
  const p = new URLSearchParams({ type: state.type });
  const defaults = { sort: 'desc', in: 'title' };
  for (const [k, v] of Object.entries(state.query)) if (v && defaults[k] !== v) p.set(k, v);
  history.replaceState(null, '', '?' + p);
}

// --- Actions ---

function showNotice(err) {
  state.notice = err;
  renderNotice();
}

async function search(more = false) {
  if (state.loading) return;
  if (!more) {
    const q = readForm();
    if (!q.subreddit && !q.author) {
      showNotice(new AppError('needSubOrAuthor'));
      return;
    }
    Object.assign(state, { query: q, cursor: null, items: [], done: false });
    syncUrl();
  }
  showNotice(null);
  state.loading = true;
  $('submit').disabled = true;
  renderResults();
  try {
    const data = await fetchPage(state.type, state.query, state.cursor);
    const seen = new Set(state.items.map(i => i.id));
    state.items.push(...data.filter(i => !seen.has(i.id)));
    state.done = data.length < PAGE_SIZE;
    if (data.length) state.cursor = data[data.length - 1].created_utc;
  } catch (err) {
    showNotice(err);
    if (!state.items.length) state.query = null;
  } finally {
    state.loading = false;
    $('submit').disabled = false;
    renderResults();
  }
}

function setType(type) {
  state.type = type;
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.type === type));
  $('keywords').placeholder = t(type === 'posts' ? 'keywordsPosts' : 'keywordsComments');
  $('inField').style.display = type === 'posts' ? '' : 'none';
}

function toggleMore(force) {
  const open = $('more').classList.toggle('open', force);
  $('moreToggle').textContent = t(open ? 'lessFilters' : 'moreFilters');
}

// Re-translates everything on screen, including results already loaded
function refreshLanguage() {
  translatePage();
  $('keywords').placeholder = t(state.type === 'posts' ? 'keywordsPosts' : 'keywordsComments');
  $('moreToggle').textContent = t($('more').classList.contains('open') ? 'lessFilters' : 'moreFilters');
  renderLanguageMenu();
  renderNotice();
  renderResults();
}

// --- Events ---

$('form').addEventListener('submit', e => { e.preventDefault(); search(); });
$('moreToggle').addEventListener('click', () => toggleMore());
document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.type === state.type) return;
  setType(b.dataset.type);
  if (state.query) search();
}));
$('results').addEventListener('click', e => {
  if (e.target.id === 'loadMore') search(true);
  if (e.target.matches('[data-expand]')) {
    const body = e.target.closest('.card').querySelector('.body');
    const expanded = body.classList.toggle('expanded');
    e.target.textContent = t(expanded ? 'seeLess' : 'seeMore');
  }
});
initLanguageMenu(code => { setLanguage(code); refreshLanguage(); });

// --- Start ---

startStarfield($('bg'));

// Restore a search from the URL, so links can be shared
const initial = Object.fromEntries(new URLSearchParams(location.search));
if (initial.lang) setLanguage(initial.lang, { persist: false });
setType(initial.type === 'comments' ? 'comments' : 'posts');
fillForm(initial);
refreshLanguage();
if (initial.subreddit || initial.author) search();
