const mongoose = require('mongoose');
const AlbumStore = require('../models/AlbumStore');

const KINDS = ['standard', 'college', 'tour'];
const MAX_ALBUMS = 200;
const BAD_KEYS = ['__proto__', 'constructor', 'prototype'];

const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');

// Keep only the fields we expect, so nothing unexpected gets stored
const cleanAlbum = (a) => {
  if (!a || typeof a !== 'object' || typeof a.id !== 'string' || !a.id.trim()) return null;
  const name = str(a.name, 100).trim();
  if (!name) return null;

  const kind = KINDS.includes(a.kind) ? a.kind : 'standard';
  const out = {
    id: a.id.slice(0, 100),
    name,
    description: str(a.description, 500),
    kind,
    locked: a.locked === true
  };
  if (kind === 'tour') {
    out.location = str(a.location, 150);
    out.date = str(a.date, 30);
  }
  return out;
};

const cleanAssignments = (obj) => {
  const out = {};
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return out;
  for (const [photoId, albumId] of Object.entries(obj)) {
    if (BAD_KEYS.includes(photoId) || photoId.includes('.') || photoId.startsWith('$')) continue;
    if (typeof albumId === 'string' && albumId) out[photoId] = albumId.slice(0, 100);
  }
  return out;
};

// GET /api/albums/:userId
// Returns { albums: null, assignments: null } when the user has nothing saved yet
const getAlbums = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid userId.' });
    }

    const doc = await AlbumStore.findOne({ userId });
    if (!doc) return res.status(200).json({ albums: null, assignments: null });

    res.status(200).json({ albums: doc.albums, assignments: doc.assignments });
  } catch (error) {
    console.error('Error fetching albums:', error);
    res.status(500).json({ message: 'Server error while fetching albums' });
  }
};

// PUT /api/albums/:userId  – replaces the user's whole album data
const saveAlbums = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid userId.' });
    }

    const { albums, assignments } = req.body || {};
    if (!Array.isArray(albums) || albums.length > MAX_ALBUMS) {
      return res.status(400).json({ message: `albums must be an array of at most ${MAX_ALBUMS} items.` });
    }

    const cleanedAlbums = albums.map(cleanAlbum).filter(Boolean);
    const cleanedAssignments = cleanAssignments(assignments);

    const doc = await AlbumStore.findOneAndUpdate(
      { userId },
      { albums: cleanedAlbums, assignments: cleanedAssignments },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({ message: 'Albums saved', albums: doc.albums, assignments: doc.assignments });
  } catch (error) {
    console.error('Error saving albums:', error);
    res.status(500).json({ message: 'Server error while saving albums' });
  }
};

module.exports = { getAlbums, saveAlbums };