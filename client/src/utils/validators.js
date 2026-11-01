import {
  EMAIL_REGEX,
  MAX_UPLOAD_MB,
  MAX_AVATAR_MB,
  ACCEPTED_TYPES,
  ALBUM_NAME_MAX,
  ALBUM_DESC_MAX,
} from './constants';

export const validateAuth = ({ name, email, password }, mode) => {
  const errors = {};
  if (mode === 'register' && (!name || name.trim().length < 2))
    errors.name = 'Name must be at least 2 characters';
  if (!EMAIL_REGEX.test(email || '')) errors.email = 'Enter a valid email address';
  if (!password || password.length < 6) errors.password = 'Password must be at least 6 characters';
  return errors;
};

export const validateProfile = ({ name, email }) => {
  const errors = {};
  if (!name || name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  else if (name.trim().length > 60) errors.name = 'Name must be 60 characters or fewer';
  if (!EMAIL_REGEX.test((email || '').trim())) errors.email = 'Enter a valid email address';
  return errors;
};

export const validateFile = (file, maxMb = MAX_UPLOAD_MB) => {
  if (!ACCEPTED_TYPES.includes(file.type)) return 'Unsupported file type. Use JPG, PNG, WEBP or GIF.';
  if (file.size > maxMb * 1024 * 1024) return `File exceeds ${maxMb} MB`;
  return null;
};

export const validateAvatar = (file) => validateFile(file, MAX_AVATAR_MB);

/** kind: 'standard' | 'college' | 'tour'. Tours also need a location and a date. */
export const validateAlbum = ({ name, description, location, date }, kind, albums = [], ignoreId) => {
  const errors = {};
  const trimmed = (name || '').trim();
  if (trimmed.length < 2) errors.name = 'Name must be at least 2 characters';
  else if (trimmed.length > ALBUM_NAME_MAX) errors.name = `Name must be ${ALBUM_NAME_MAX} characters or fewer`;
  else if (albums.some((a) => a.id !== ignoreId && a.name.trim().toLowerCase() === trimmed.toLowerCase()))
    errors.name = 'An album with this name already exists';

  if ((description || '').trim().length > ALBUM_DESC_MAX)
    errors.description = `Description must be ${ALBUM_DESC_MAX} characters or fewer`;

  if (kind === 'tour') {
    if (!(location || '').trim()) errors.location = 'Enter the tour location';
    if (!date) errors.date = 'Select the tour date';
  }
  return errors;
};
