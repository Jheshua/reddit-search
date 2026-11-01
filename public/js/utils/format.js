// Text and date helpers

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Escapes the text and wraps each keyword in <mark>
export function highlight(text, keywords) {
  const safe = escapeHtml(text);
  if (!keywords) return safe;
  const words = keywords.split(/\s+/).filter(w => w.length > 1).map(w => escapeHtml(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!words.length) return safe;
  return safe.replace(new RegExp(`(${words.join('|')})`, 'gi'), '<mark>$1</mark>');
}

// "5 minutes ago", "hace 5 minutos"... in the given language
export function timeAgo(utc, lang) {
  const s = utc - Date.now() / 1000;
  const units = [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]];
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  for (const [unit, secs] of units) {
    if (Math.abs(s) >= secs || unit === 'second') return rtf.format(Math.round(s / secs), unit);
  }
}

export function fullDate(utc, lang) {
  return new Date(utc * 1000).toLocaleString(lang, { dateStyle: 'medium', timeStyle: 'short' });
}
