const express = require('express');
const router = express.Router();
const { getAlbums, saveAlbums } = require('../controllers/albumController');
const auth = require('../middleware/authMiddleware');
const requireSameUser = require('../middleware/requireSameUser');

/**
 * @swagger
 * /api/albums/{userId}:
 *   get:
 *     summary: Get a user's albums and photo-to-album assignments
 *     tags: [Albums]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Albums data (albums is null when nothing is saved yet)
 *   put:
 *     summary: Save a user's albums and photo-to-album assignments
 *     tags: [Albums]
 *     parameters:
 *       - in: path
 *         name: userId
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
 *               albums:
 *                 type: array
 *                 items:
 *                   type: object
 *               assignments:
 *                 type: object
 *     responses:
 *       200:
 *         description: Albums saved
 */
router.use(auth);
router.get('/:userId', requireSameUser, getAlbums);
router.put('/:userId', requireSameUser, saveAlbums);

module.exports = router;