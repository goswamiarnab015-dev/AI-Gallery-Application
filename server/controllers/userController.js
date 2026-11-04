const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Photo = require('../models/Photo');
const AlbumStore = require('../models/AlbumStore');
const toPublicUser = require('../utils/publicUser');

const UPLOADS = path.join(__dirname, '../uploads');
const AVATARS = path.join(UPLOADS, 'avatars');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8; // keep in sync with the Settings page

const unlinkQuiet = (file) =>
  fs.unlink(file, (err) => {
    if (err && err.code !== 'ENOENT') console.error('Could not delete file:', err.message);
  });

const removeAvatarFile = (filename) => {
  if (filename) unlinkQuiet(path.join(AVATARS, path.basename(filename)));
};

// 1. View Profile
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(toPublicUser(user, req));
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// 2. Edit Profile (name, email, optional avatar picture)
const updateUserProfile = async (req, res) => {
  const newAvatar = req.file?.filename;
  const fail = (status, message) => {
    removeAvatarFile(newAvatar); // don't leave an unused upload behind
    return res.status(status).json({ message });
  };

  try {
    const user = await User.findById(req.user.id);
    if (!user) return fail(404, 'User not found');

    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : user.name;
    const email = typeof body.email === 'string' ? body.email.trim() : user.email;

    if (!name || name.length > 60) return fail(400, 'Name is required and must be at most 60 characters.');
    if (!EMAIL_RE.test(email)) return fail(400, 'Please enter a valid email address.');

    if (email !== user.email) {
      const taken = await User.findOne({ email, _id: { $ne: user._id } });
      if (taken) return fail(400, 'That email address is already in use.');
    }

    const oldAvatar = user.avatar;
    user.name = name;
    user.email = email;
    if (newAvatar) user.avatar = newAvatar;
    await user.save();

    if (newAvatar && oldAvatar) removeAvatarFile(oldAvatar);

    res.status(200).json({ message: 'Profile updated successfully', user: toPublicUser(user, req) });
  } catch (error) {
    console.error('Error updating profile:', error);
    if (error.code === 11000) return fail(400, 'That email address is already in use.');
    fail(500, 'Server error');
  }
};

// 3. Change Password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || !currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required.' });
    }
    if (newPassword.length < MIN_PASSWORD) {
      return res.status(400).json({ message: `New password must be at least ${MIN_PASSWORD} characters.` });
    }
    if (newPassword === currentPassword) {
      return res.status(400).json({ message: 'New password must be different from the current one.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) return res.status(400).json({ message: 'Incorrect current password' });

    user.password = newPassword; // hashed by the pre-save hook in User.js
    await user.save();

    res.status(200).json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// 4. Delete Account (needs the password) — removes the user, their photos, files and albums
const deleteAccount = async (req, res) => {
  try {
    const { password } = req.body || {};
    if (typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Please enter your password to confirm.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(400).json({ message: 'Incorrect password' });

    const photos = await Photo.find({ userId: user._id }).select('photoUrl');
    photos.forEach((p) => unlinkQuiet(path.join(UPLOADS, path.basename(p.photoUrl))));

    await Photo.deleteMany({ userId: user._id });
    await AlbumStore.deleteOne({ userId: user._id });
    removeAvatarFile(user.avatar);
    await User.deleteOne({ _id: user._id });

    res.status(200).json({ message: 'Your account has been deleted.' });
  } catch (error) {
    console.error('Error deleting account:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getUserProfile, updateUserProfile, changePassword, deleteAccount };