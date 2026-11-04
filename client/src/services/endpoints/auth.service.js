import api from '../api';
import { normalizeUser } from '@/utils/normalize';

const PROFILE_ENDPOINT = '/users/me';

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

  /** Current user's profile. */
  async me() {
    const { data } = await api.get(PROFILE_ENDPOINT);
    return normalizeUser(data?.user ?? data);
  },

  /** Update name, email and (optional) avatar — sent as multipart/form-data. */
  async updateProfile({ name, email, avatar }) {
    const form = new FormData();
    form.append('name', name);
    form.append('email', email);
    if (avatar) form.append('avatar', avatar);
    const { data } = await api.put(PROFILE_ENDPOINT, form);
    return { user: normalizeUser(data?.user ?? data), token: data?.token };
  },

  async changePassword(currentPassword, newPassword) {
    await api.put(`${PROFILE_ENDPOINT}/change-password`, { currentPassword, newPassword });
  },

  async deleteAccount(password) {
    await api.delete(PROFILE_ENDPOINT, { data: { password } });
  },
};