const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {
  getUserProfile,
  updateUserProfile,
  changePassword,
  deleteAccount
} = require('../controllers/userController');
const checkUser = require('../middleware/authMiddleware');

const avatarDir = path.join(__dirname, '../uploads/avatars');
if (!fs.existsSync(avatarDir)) {
  fs.mkdirSync(avatarDir, { recursive: true });
}

const MAX_AVATAR_MB = 5; // keep in sync with MAX_AVATAR_MB in client/src/utils/constants.js
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, avatarDir),
    filename: (req, file, cb) =>
      cb(null, `${req.user.id}-${Date.now()}${path.extname(file.originalname).toLowerCase()}`)
  }),
  limits: { fileSize: MAX_AVATAR_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new Error('Profile picture must be a JPG, PNG, WEBP or GIF image.'));
  }
});

// Clean JSON errors for picture problems (too big, wrong type)
const uploadAvatar = (req, res, next) => {
  upload.single('avatar')(req, res, (err) => {
    if (!err) return next();
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? `Picture is too large. Maximum size is ${MAX_AVATAR_MB} MB.` : err.message;
    res.status(400).json({ message });
  });
};

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     summary: Get the logged-in user's profile (header Authorization Bearer token)
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: User profile
 *   put:
 *     summary: Update name, email and optional avatar (multipart/form-data)
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Profile updated
 *   delete:
 *     summary: Delete the account (body { password })
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Account deleted
 * /api/users/me/change-password:
 *   put:
 *     summary: Change password (body { currentPassword, newPassword })
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Password changed
 */

router.get('/me', checkUser, getUserProfile);
router.put('/me', checkUser, uploadAvatar, updateUserProfile);
router.put('/me/change-password', checkUser, changePassword);
router.delete('/me', checkUser, deleteAccount);

module.exports = router;