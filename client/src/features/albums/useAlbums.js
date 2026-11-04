import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useAuth from '@/hooks/useAuth';
import { albumService } from '@/services/endpoints/album.service';
import { validateAlbum } from '@/utils/validators';
import { GENERAL_ALBUM_ID } from '@/utils/constants';

const NO_PHOTOS = [];

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const clean = ({ name, description, location, date }, kind) => ({
  name: (name || '').trim(),
  description: (description || '').trim(),
  ...(kind === 'tour' && { location: (location || '').trim(), date: date || '' }),
});

/**
 * Albums for the signed-in user.
 * Pass the user's photos so each album gets its photos, count and cover image.
 * A photo belongs to one album; photos without an assignment are in "General".
 *
 * Albums are kept on the server. The browser copy is a fast cache, so the page
 * shows instantly and still works if the server is briefly unreachable.
 */
export default function useAlbums(photos = NO_PHOTOS) {
  const { user } = useAuth();
  const userId = user?.id || user?._id;

  const [store, setStore] = useState(() => albumService.read(userId));
  const [syncError, setSyncError] = useState('');
  const latest = useRef(store); // always the newest data, even inside quick successive calls
  const touched = useRef(false); // true once the user changed something on this screen
  const queue = useRef(Promise.resolve()); // saves go to the server one after another

  /** Send the newest data to the server. Saves are queued so they never arrive out of order. */
  const pushToServer = useCallback(() => {
    if (!userId) return;
    queue.current = queue.current
      .then(() => albumService.save(userId, latest.current))
      .then(() => setSyncError(''))
      .catch(() =>
        setSyncError(
          'Your albums are saved in this browser, but could not be synced to the server. They will sync again on your next change.'
        )
      );
  }, [userId]);

  // On open: take the server copy. If the server has none yet (first use), upload the local one.
  useEffect(() => {
    if (!userId) return undefined;
    let cancelled = false;

    (async () => {
      try {
        const remote = await albumService.load(userId);
        if (cancelled) return;

        if (remote && !touched.current) {
          try {
            albumService.write(userId, remote);
          } catch {
            /* the cache is optional; the server copy is what matters */
          }
          latest.current = remote;
          setStore(remote);
        } else {
          pushToServer(); // nothing on the server yet, or the user already edited here
        }
      } catch {
        if (!cancelled) setSyncError('Could not load your albums from the server. Showing the copy saved in this browser.');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, pushToServer]);

  /** Save locally first, then update the screen, then sync — a failed local save leaves everything unchanged. */
  const commit = useCallback(
    (change) => {
      const next = change(latest.current);
      albumService.write(userId, next);
      latest.current = next;
      touched.current = true;
      setStore(next);
      pushToServer();
      return next;
    },
    [userId, pushToServer]
  );

  const albumIdOf = useCallback(
    (photoId) => {
      const id = store.assignments[photoId];
      return store.albums.some((a) => a.id === id) ? id : GENERAL_ALBUM_ID;
    },
    [store]
  );

  const albums = useMemo(() => {
    const grouped = new Map(store.albums.map((a) => [a.id, []]));
    photos.forEach((p) => grouped.get(albumIdOf(p.id))?.push(p));
    return store.albums.map((a) => {
      const list = grouped.get(a.id);
      return { ...a, photos: list, count: list.length, cover: list[0]?.url || '' };
    });
  }, [store, photos, albumIdOf]);

  /** Throws an error carrying `fields` (per-field messages) when the values are invalid. */
  const assertValid = (values, kind, ignoreId) => {
    const errors = validateAlbum(values, kind, latest.current.albums, ignoreId);
    if (Object.keys(errors).length) {
      const err = new Error(Object.values(errors)[0]);
      err.fields = errors;
      throw err;
    }
  };

  const createAlbum = useCallback(
    (values) => {
      const kind = values.kind || 'standard';
      assertValid(values, kind);
      const created = { id: newId(), kind, locked: false, ...clean(values, kind) };
      commit((s) => ({ ...s, albums: [...s.albums, created] }));
      return created;
    },
    [commit]
  );

  const updateAlbum = useCallback(
    (id, values) => {
      const current = latest.current.albums.find((a) => a.id === id);
      if (!current) throw new Error('This album no longer exists.');
      if (current.locked) throw new Error('This album cannot be changed.');
      assertValid(values, current.kind, id);
      commit((s) => ({
        ...s,
        albums: s.albums.map((a) => (a.id === id ? { ...a, ...clean(values, a.kind) } : a)),
      }));
    },
    [commit]
  );

  /** Deleting an album never deletes photos — they go back to "General". */
  const deleteAlbum = useCallback(
    (id) => {
      const current = latest.current.albums.find((a) => a.id === id);
      if (!current) return;
      if (current.locked) throw new Error('This album cannot be deleted.');
      commit((s) => ({
        albums: s.albums.filter((a) => a.id !== id),
        assignments: Object.fromEntries(Object.entries(s.assignments).filter(([, albumId]) => albumId !== id)),
      }));
    },
    [commit]
  );

  /** Add photos to an album, or move them if they are already in another one. */
  const assignPhotos = useCallback(
    (photoIds, albumId) => {
      if (!latest.current.albums.some((a) => a.id === albumId)) throw new Error('This album no longer exists.');
      commit((s) => {
        const assignments = { ...s.assignments };
        photoIds.forEach((id) => {
          if (albumId === GENERAL_ALBUM_ID) delete assignments[id];
          else assignments[id] = albumId;
        });
        return { ...s, assignments };
      });
    },
    [commit]
  );

  return { albums, albumIdOf, createAlbum, updateAlbum, deleteAlbum, assignPhotos, syncError };
}