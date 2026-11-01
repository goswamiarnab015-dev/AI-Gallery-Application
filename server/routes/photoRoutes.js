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
  deletePhoto 
} = require('../controllers/photoController');

// Ensure 'uploads' directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure disk storage for Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    // Generate unique file name: timestamp-originalName
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

/**
 * @swagger
 * /api/photos/upload:
 *   post:
 *     summary: Upload a new photo from your device
 *     tags: [Photos]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *               - userId
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Select an image file to upload
 *               userId:
 *                 type: string
 *                 description: Valid MongoDB User ID
 *                 example: 651a2b3c4d5e6f7a8b9c0d1e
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
 *     summary: Get all photos for a user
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

router.post('/upload', upload.single('image'), uploadPhoto);
router.get('/user/:userId', getUserPhotos);
router.get('/:id', getPhotoById);
router.put('/:id', updatePhoto);
router.delete('/:id', deletePhoto);

module.exports = router;