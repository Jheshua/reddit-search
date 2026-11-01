// Client for the Arctic Shift API: https://github.com/ArthurHeitmann/arctic_shift/tree/master/api

import { AppError } from './errors.js';

const API_BASE = 'https://arctic-shift.photon-reddit.com/api';
export const PAGE_SIZE = 25;

// type: 'posts' | 'comments'
function buildUrl(type, q, cursor) {
  const p = new URLSearchParams({ limit: PAGE_SIZE, sort: q.sort });
  if (q.subreddit) p.set('subreddit', q.subreddit);
  if (q.author) p.set('author', q.author);
  if (q.keywords) p.set(type === 'posts' ? q.in : 'body', q.keywords);
  if (q.after) p.set('after', q.after);
  if (q.before) p.set('before', q.before);
  // Pagination: continue from the last item's timestamp
  if (cursor) p.set(q.sort === 'asc' ? 'after' : 'before', cursor);
  return `${API_BASE}/${type}/search?${p}`;
}

export async function fetchPage(type, q, cursor, retries = 2) {
  const res = await fetch(buildUrl(type, q, cursor));
  if (res.status === 429) {
    const wait = res.headers.get('x-ratelimit-reset');
    throw wait ? new AppError('rateLimit', { s: wait }) : new AppError('rateLimitShort');
  }
  const json = await res.json().catch(() => ({}));
  // The API often times out on the first try and succeeds on a retry
  if (json.error && /timeout/i.test(json.error) && retries > 0) {
    await new Promise(r => setTimeout(r, 3000));
    return fetchPage(type, q, cursor, retries - 1);
  }
  if (json.error) throw toAppError(json.error);
  if (!res.ok) throw new AppError('serverError');
  return json.data || [];
}

function toAppError(msg) {
  if (/timeout|timed out/i.test(msg)) return new AppError('timeout');
  if (/requires one of/i.test(msg)) return new AppError('needFilterForKeywords');
  return Object.assign(new Error(msg), { raw: msg });
}
