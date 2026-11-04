const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const { 
  uploadPhoto, 
  getUserPhotos, 
  getPhotoById, 
  updatePhoto, 
  toggleFavorite,
  deletePhoto 
} = require('../controllers/photoController');
const auth = require('../middleware/authMiddleware');
const requireSameUser = require('../middleware/requireSameUser');

// Ensure 'uploads' directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure disk storage for Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir); // absolute path, works no matter where the server is started
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname).toLowerCase());
  }
});

const MAX_UPLOAD_MB = 10; // keep in sync with MAX_UPLOAD_MB in client/src/utils/constants.js
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new Error('Only JPG, PNG, WEBP or GIF images are allowed.'));
  }
});

// Wraps multer so its errors come back as clean JSON instead of an HTML error page
const uploadSingle = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (!err) return next();
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `File is too large. Maximum size is ${MAX_UPLOAD_MB} MB.`
        : err.message;
    return res.status(400).json({ message });
  });
};

/**
 * @swagger
 * /api/photos/upload:
 *   post:
 *     summary: Upload a new photo (needs Authorization Bearer token)
 *     tags: [Photos]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Select an image file to upload
 *               title:
 *                 type: string
 *                 example: ""
 *               description:
 *                 type: string
 *                 example: ""
 *     responses:
 *       201:
 *         description: Photo uploaded successfully
 * 
 * /api/photos/user/{userId}:
 *   get:
 *     summary: Get all photos for the logged-in user
 *     tags: [Photos]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of user photos
 * 
 * /api/photos/{id}/favorite:
 *   patch:
 *     summary: Toggle favorite on a photo
 *     tags: [Photos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Favorite toggled
 * 
 * /api/photos/{id}:
 *   get:
 *     summary: Get a single photo by ID
 *     tags: [Photos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Photo details
 *   put:
 *     summary: Edit photo details
 *     tags: [Photos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Photo updated successfully
 *   delete:
 *     summary: Delete a photo
 *     tags: [Photos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Photo deleted successfully
 */

router.use(auth); // every photo route needs a logged-in user

router.post('/upload', uploadSingle, uploadPhoto);
router.get('/user/:userId', requireSameUser, getUserPhotos);
router.patch('/:id/favorite', toggleFavorite);
router.get('/:id', getPhotoById);
router.put('/:id', updatePhoto);
router.delete('/:id', deletePhoto);

module.exports = router;