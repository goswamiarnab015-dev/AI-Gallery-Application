export const formatDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatBytes = (bytes) => {
  if (typeof bytes !== 'number' || Number.isNaN(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
};

export const toTitleCase = (s = '') =>
  s.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());

export const padId = (n, len = 4) => String(n).padStart(len, '0');

/** Most frequent tags across photos → [[tag, count], ...] */
export const topTags = (photos = [], limit = 6) => {
  const counts = photos
    .flatMap((p) => p.tags || [])
    .reduce((m, t) => ({ ...m, [t]: (m[t] || 0) + 1 }), {});
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
};

/** pluralize(3, 'photo') → "3 photos" */
export const pluralize = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
