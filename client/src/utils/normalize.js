// Keeps the UI safe regardless of small differences in backend responses
// (e.g. MongoDB returns `_id` instead of `id`).

export const normalizeUser = (u) => (u ? { ...u, id: u.id ?? u._id } : null);

export const normalizePhoto = (p = {}) => ({
  ...p,
  id: p.id ?? p._id,
  url: p.photoUrl || p.url, // This maps the backend's photoUrl to the frontend's url
  title: p.title || p.originalName || p.filename || 'Untitled',
  tags: Array.isArray(p.tags) ? p.tags : [],
  favorite: !!p.favorite,
});

/** Accepts either an array or an object wrapping the array. */
export const normalizePhotoList = (data) => {
  const list = Array.isArray(data) ? data : data?.photos ?? data?.results ?? data?.data ?? [];
  return Array.isArray(list) ? list.map(normalizePhoto) : [];
};