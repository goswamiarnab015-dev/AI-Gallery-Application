import { ALBUMS_KEY_PREFIX, GENERAL_ALBUM_ID, COLLEGE_ALBUM_ID } from '@/utils/constants';

/**
 * Album storage.
 *
 * The backend has no album endpoints yet, so albums are saved per user in the
 * browser (localStorage). Only this file knows that — to move albums to the
 * server later, replace `read` / `write` with API calls and keep the same shape:
 *
 *   { albums: [{ id, name, description, kind, locked, location?, date? }],
 *     assignments: { [photoId]: albumId } }       // no entry = "General"
 *
 * kind: 'standard' | 'college' | 'tour'
 */

const storageKey = (userId) => `${ALBUMS_KEY_PREFIX}${userId}`;

const album = (id, name, description = '', kind = 'standard', locked = false) => ({
  id,
  name,
  description,
  kind,
  locked,
});

const GENERAL = album(GENERAL_ALBUM_ID, 'General', 'Photos that are not in a specific album.', 'standard', true);
const COLLEGE = album(COLLEGE_ALBUM_ID, 'College Photos', 'Campus life, classes and college events.', 'college', true);

const defaultAlbums = () => [
  GENERAL,
  album('personal', 'Personal'),
  album('friends', 'Friends'),
  album('family', 'Family'),
  COLLEGE,
  album('travel', 'Travel'),
  album('events', 'Events'),
];

/** The General and College Photos albums must always exist. */
const withRequiredAlbums = (albums) => {
  const list = [...albums];
  if (!list.some((a) => a.id === GENERAL_ALBUM_ID)) list.unshift(GENERAL);
  if (!list.some((a) => a.id === COLLEGE_ALBUM_ID)) list.push(COLLEGE);
  return list;
};

export const albumService = {
  read(userId) {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey(userId)) || 'null');
      if (parsed && Array.isArray(parsed.albums) && parsed.assignments && typeof parsed.assignments === 'object') {
        return { albums: withRequiredAlbums(parsed.albums), assignments: parsed.assignments };
      }
    } catch {
      /* unreadable data → start from the defaults */
    }
    return { albums: defaultAlbums(), assignments: {} };
  },

  write(userId, data) {
    try {
      localStorage.setItem(storageKey(userId), JSON.stringify(data));
    } catch {
      throw new Error('Your albums could not be saved in this browser. Check that storage is not full or blocked.');
    }
  },
};
