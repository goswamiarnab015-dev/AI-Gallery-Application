import { API_URL } from '@/utils/constants';

// Keeps the UI safe regardless of small differences in backend responses
// (e.g. MongoDB returns `_id` instead of `id`).

// The server's address (http://localhost:3000), taken from the API address the client already uses
const API_ORIGIN = (() => {
  try {
    return new URL(API_URL).origin;
  } catch {
    return '';
  }
})();

const fileName = (value) => String(value || '').split(/[\\/]/).pop().split('?')[0];

/**
 * Builds a working address for an uploaded file from its file name only,
 * so a wrong host stored in the database can never break the image.
 * Anything that isn't one of our /uploads/ files is left unchanged.
 */
export const uploadUrl = (value, folder = '') => {
  const raw = String(value || '');
  if (!raw) return '';
  if (!raw.includes('/uploads/')) return raw;
  const name = fileName(raw);
  if (!name) return '';
  return `${API_ORIGIN}/uploads/${folder ? `${folder}/` : ''}${encodeURIComponent(name)}`;
};

export const normalizeUser = (u) =>
  u
    ? {
        ...u,
        id: u.id ?? u._id,
        avatar: uploadUrl(u.avatar, 'avatars'),
      }
    : null;

export const normalizePhoto = (p = {}) => {
  const tags = Array.isArray(p.tags) ? p.tags : Array.isArray(p.aiTags) ? p.aiTags : [];

  return {
    ...p,
    id: p.id ?? p._id,
    url: uploadUrl(p.photoUrl || p.url),
    title: p.title || p.originalName || p.filename || 'Untitled',
    tags,
    favorite: !!(p.favorite ?? p.isFavorite),
  };
};

/** Accepts either an array or an object wrapping the array. */
export const normalizePhotoList = (data) => {
  const list = Array.isArray(data) ? data : data?.photos ?? data?.results ?? data?.data ?? [];
  return Array.isArray(list) ? list.map(normalizePhoto) : [];
};