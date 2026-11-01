export const APP_NAME = 'AI-Photo-Gallery';
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Backend endpoint used by the Edit Profile page (see README → "Backend requirements").
export const PROFILE_ENDPOINT = import.meta.env.VITE_PROFILE_ENDPOINT || '/auth/profile';

export const TOKEN_KEY = 'aig_token';
export const USER_KEY = 'aig_user';
export const PAGE_SIZE = 24;
export const MAX_UPLOAD_MB = 10;
export const MAX_AVATAR_MB = 5;
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// Albums
export const ALBUMS_KEY_PREFIX = 'aig_albums_';
export const GENERAL_ALBUM_ID = 'general';
export const COLLEGE_ALBUM_ID = 'college-photos';
export const ALBUM_NAME_MAX = 40;
export const ALBUM_DESC_MAX = 200;
export const MAX_BULK_FILES = 50;
export const COLLEGE_EVENT_SUGGESTIONS = [
  'Classroom',
  'Campus',
  'Farewell',
  "Fresher's party",
  'Cultural events',
  'Seminars',
];

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
