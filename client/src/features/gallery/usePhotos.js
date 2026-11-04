import { useCallback, useEffect, useState, useContext } from 'react';
import { photoService } from '@/services/endpoints/photo.service';
import { AuthContext } from '@/store/auth-context';

/** Loads the signed-in user's photos from the backend. */
export default function usePhotos() {
  const { user } = useContext(AuthContext);
  const userId = user?.id || user?._id;

  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!userId) {
      setPhotos([]);
      setError('');
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      setPhotos(await photoService.list(userId));
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const upload = async (files, onProgress) => {
    if (!userId) {
      throw new Error('User ID is missing. Please log in again.');
    }

    // Pass the userId to the photo service here!
    const added = await photoService.upload(files, onProgress, userId);

    setPhotos((p) => [...added, ...p]);
    return added;
  };

  const remove = async (id) => {
    await photoService.remove(id);
    setPhotos((p) => p.filter((x) => x.id !== id));
  };

  const toggleFavorite = async (id) => {
    const updated = await photoService.toggleFavorite(id);
    setPhotos((p) => p.map((x) => (x.id === id ? { ...x, ...updated } : x)));
    return updated;
  };

  return { photos, loading, error, refresh, upload, remove, toggleFavorite };
}
