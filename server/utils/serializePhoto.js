const path = require('path');

// Address of this server as the browser must reach it
const baseUrl = (req) =>
  (process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');

const fileUrl = (req, filename) => `${baseUrl(req)}/uploads/${filename}`;

// Rebuilds the image address from the file name, so old records with a stale host still work
const serializePhoto = (photo, req) => {
  const obj = typeof photo.toObject === 'function' ? photo.toObject() : { ...photo };
  const filename = path.basename(String(obj.photoUrl || ''));
  const url = filename ? fileUrl(req, filename) : '';

  return {
    ...obj,
    id: String(obj._id),
    photoUrl: url,
    url,
    favorite: Boolean(obj.isFavorite)
  };
};

module.exports = { serializePhoto, fileUrl, baseUrl };