import api from '../api';
import { normalizePhotoList } from '@/utils/normalize';

export const aiService = {
  // Natural-language search over your photos
  async search(query) {
    const { data } = await api.post('/ai/search', { query });
    return normalizePhotoList(data);
  },
};
