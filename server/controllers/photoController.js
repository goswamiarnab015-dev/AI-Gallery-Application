const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Photo = require('../models/Photo');
const { serializePhoto, fileUrl } = require('../utils/serializePhoto');

const UPLOAD_DIR = path.join(__dirname, '../uploads');

// Deletes an image file from the uploads folder (safe if it is already gone)
const removeFileFromDisk = (filename) => {
  if (!filename) return;
  fs.unlink(path.join(UPLOAD_DIR, path.basename(filename)), (err) => {
    if (err && err.code !== 'ENOENT') {
      console.error('Could not delete file from disk:', err.message);
    }
  });
};

const validId = (id) => mongoose.Types.ObjectId.isValid(id);
const mine = (req) => ({ _id: req.params.id, userId: req.user.id }); // a photo is only reachable by its owner

// 1. Upload a new photo (always saved for the logged-in user)
const uploadPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an image file.' });
    }

    const { title, description } = req.body;

    const newPhoto = new Photo({
      userId: req.user.id,
      photoUrl: fileUrl(req, req.file.filename),
      title: title || req.file.originalname,
      description: description || ''
    });

    await newPhoto.save();
    res.status(201).json({ message: 'Photo uploaded successfully!', photo: serializePhoto(newPhoto, req) });
  } catch (error) {
    console.error('Error uploading photo:', error);
    removeFileFromDisk(req.file?.filename); // don't leave an orphan file behind
    res.status(500).json({ message: 'Server error during photo upload' });
  }
};

// 2. Gallery (the route already checks :userId is the logged-in user)
const getUserPhotos = async (req, res) => {
  try {
    const photos = await Photo.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(photos.map((p) => serializePhoto(p, req)));
  } catch (error) {
    console.error('Error fetching photos:', error);
    res.status(500).json({ message: 'Server error while fetching photos' });
  }
};

// 3. Single photo
const getPhotoById = async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: 'Photo not found' });
    const photo = await Photo.findOne(mine(req));
    if (!photo) return res.status(404).json({ message: 'Photo not found' });
    res.status(200).json(serializePhoto(photo, req));
  } catch (error) {
    console.error('Error fetching photo:', error);
    res.status(500).json({ message: 'Server error while fetching photo' });
  }
};

// 4. Edit title / description
const updatePhoto = async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: 'Photo not found' });

    const { title, description } = req.body || {};
    const update = {};
    if (typeof title === 'string') update.title = title.trim().slice(0, 200) || 'Untitled';
    if (typeof description === 'string') update.description = description.slice(0, 2000);

    const photo = await Photo.findOneAndUpdate(mine(req), update, { new: true });
    if (!photo) return res.status(404).json({ message: 'Photo not found' });
    res.status(200).json({ message: 'Photo updated successfully', photo: serializePhoto(photo, req) });
  } catch (error) {
    console.error('Error updating photo:', error);
    res.status(500).json({ message: 'Server error while updating photo' });
  }
};

// 5. Toggle favorite
const toggleFavorite = async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: 'Photo not found' });
    const photo = await Photo.findOne(mine(req));
    if (!photo) return res.status(404).json({ message: 'Photo not found' });

    photo.isFavorite = !photo.isFavorite;
    await photo.save();
    res.status(200).json({ message: 'Favorite updated', photo: serializePhoto(photo, req) });
  } catch (error) {
    console.error('Error toggling favorite:', error);
    res.status(500).json({ message: 'Server error while updating favorite' });
  }
};

// 6. Delete (record + file on disk)
const deletePhoto = async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: 'Photo not found' });
    const photo = await Photo.findOneAndDelete(mine(req));
    if (!photo) return res.status(404).json({ message: 'Photo not found' });

    removeFileFromDisk(path.basename(photo.photoUrl));
    res.status(200).json({ message: 'Photo deleted successfully' });
  } catch (error) {
    console.error('Error deleting photo:', error);
    res.status(500).json({ message: 'Server error while deleting photo' });
  }
};

module.exports = {
  uploadPhoto,
  getUserPhotos,
  getPhotoById,
  updatePhoto,
  toggleFavorite,
  deletePhoto
};