import api from '../api';
import { PROFILE_ENDPOINT } from '@/utils/constants';
import { normalizeUser } from '@/utils/normalize';

const withUser = (data) => ({ ...data, user: normalizeUser(data?.user) });

export const authService = {
  async login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    return withUser(data);
  },

  async register(name, email, password) {
    const { data } = await api.post('/auth/register', { name, email, password });
    return withUser(data);
  },

  /** Current user's profile. Accepts `{ user }` or a plain user object. */
  async me() {
    const { data } = await api.get('/auth/me');
    return normalizeUser(data?.user ?? data);
  },

  /**
   * Update the current user's profile.
   * Sent as multipart/form-data: name, email and (optional) avatar file.
   * Requires backend support — see README → "Backend requirements".
   */
  async updateProfile({ name, email, avatar }) {
    const form = new FormData();
    form.append('name', name);
    form.append('email', email);
    if (avatar) form.append('avatar', avatar);
    const { data } = await api.put(PROFILE_ENDPOINT, form);
    return { user: normalizeUser(data?.user ?? data), token: data?.token };
  },
};
