// Renders the result cards and the error notice

import { state } from '../state.js';
import { t, getLanguage } from '../i18n/i18n.js';
import { escapeHtml, highlight, timeAgo, fullDate } from '../utils/format.js';
import { $ } from '../utils/dom.js';

const ICONS = {
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  comment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
};

function permalink(item) {
  if (item.permalink) return 'https://www.reddit.com' + item.permalink;
  const post = (item.link_id || '').replace('t3_', '');
  return `https://www.reddit.com/r/${item.subreddit}/comments/${post || item.id}/_/${post ? item.id : ''}`;
}

function metaHtml(item) {
  const lang = getLanguage();
  const author = item.author && item.author !== '[deleted]'
    ? `<a href="https://www.reddit.com/user/${escapeHtml(item.author)}" target="_blank" rel="noopener">u/${escapeHtml(item.author)}</a>`
    : `<span>${t('deletedUser')}</span>`;
  return `<div class="meta">
    <a href="https://www.reddit.com/r/${escapeHtml(item.subreddit)}" target="_blank" rel="noopener">r/${escapeHtml(item.subreddit)}</a>
    <span>·</span>${author}<span>·</span>
    <span title="${fullDate(item.created_utc, lang)}">${timeAgo(item.created_utc, lang)}</span>
    ${item.over_18 ? '<span class="tag">NSFW</span>' : ''}
    ${item.link_flair_text ? `<span class="tag">${escapeHtml(item.link_flair_text)}</span>` : ''}
  </div>`;
}

function bodyHtml(text, kw) {
  if (!text || text === '[removed]' || text === '[deleted]') return '';
  const long = text.length > 320 || text.split('\n').length > 4;
  return `<p class="body">${highlight(text, kw)}</p>${long ? `<div class="foot"><button type="button" data-expand>${t('seeMore')}</button></div>` : ''}`;
}

function postCard(p, kw) {
  const link = permalink(p);
  const external = p.url && !p.url.includes('reddit.com') && !p.url.startsWith('/r/')
    ? `<div class="context">🔗 <a href="${escapeHtml(p.url)}" target="_blank" rel="noopener">${escapeHtml(p.domain || p.url)}</a></div>` : '';
  return `<article class="card">
    ${metaHtml(p)}
    <a class="title" href="${link}" target="_blank" rel="noopener">${highlight(p.title, kw)}</a>
    ${external}
    ${bodyHtml(p.selftext, kw)}
    <div class="foot">
      <span>${ICONS.up}${p.score ?? 0}</span>
      <span>${ICONS.comment}${p.num_comments ?? 0}</span>
      <a class="open" href="${link}" target="_blank" rel="noopener">${t('openOnReddit')}</a>
    </div>
  </article>`;
}

function commentCard(c, kw) {
  const link = permalink(c);
  const context = c.link_title
    ? `<div class="context">${t('inPost')} <a href="${escapeHtml(c.link_permalink || link)}" target="_blank" rel="noopener">${escapeHtml(c.link_title)}</a></div>` : '';
  return `<article class="card">
    ${metaHtml(c)}
    ${context}
    ${bodyHtml(c.body, kw) || `<p class="body deleted">${t('deletedComment')}</p>`}
    <div class="foot">
      <span>${ICONS.up}${c.score ?? 0}</span>
      <a class="open" href="${link}" target="_blank" rel="noopener">${t('openOnReddit')}</a>
    </div>
  </article>`;
}

export function renderResults() {
  const { items, loading, done, query } = state;
  const card = state.type === 'posts' ? postCard : commentCard;
  let html = '';
  if (items.length) {
    const n = `${items.length}${done ? '' : '+'}`;
    html += `<div class="hint">${t(state.type === 'posts' ? 'countPosts' : 'countComments', { n })}</div>`;
    html += items.map(i => card(i, query.keywords)).join('');
  }
  if (loading) html += '<div class="skeleton"></div>'.repeat(items.length ? 2 : 4);
  else if (query && !items.length) html += `<div class="empty">${t('noResults')}</div>`;
  else if (!done && items.length) html += `<button class="load-more" id="loadMore" type="button">${t('loadMore')}</button>`;
  $('results').innerHTML = html;
}

export function renderNotice() {
  const err = state.notice;
  const msg = !err ? '' : err.key ? t(err.key, err.params) : err.raw || t('serverError');
  $('notice').innerHTML = msg ? `<div class="notice">${escapeHtml(msg)}</div>` : '';
}
