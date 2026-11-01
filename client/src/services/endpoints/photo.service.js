import api from '../api';
import { normalizePhoto, normalizePhotoList } from '@/utils/normalize';

export const photoService = {
  async list(userId) {
    const { data } = await api.get(`/photos/user/${userId}`);
    return normalizePhotoList(data);
  },

  async upload(files, onProgress, userId) {
    if (!userId) {
      throw new Error('User ID is missing. Please log in again.');
    }

    const added = [];

    for (const file of files) {
      const form = new FormData();

      // Fixes MulterError: Unexpected field
      form.append('image', file);

      // Fixes ValidationError: Cast to ObjectId
      form.append('userId', userId);

      const { data } = await api.post('/photos/upload', form, {
        onUploadProgress: (e) => onProgress?.(Math.round((e.loaded * 100) / (e.total || 1))),
      });

      if (data?.photo) {
        added.push(normalizePhoto(data.photo));
      } else if (data) {
        added.push(normalizePhoto(data));
      }
    }

    return added;
  },

  async remove(id) {
    await api.delete(`/photos/${id}`);
  },

  async toggleFavorite(id) {
    const { data } = await api.patch(`/photos/${id}/favorite`);
    return normalizePhoto(data?.photo ?? data);
  },
};
