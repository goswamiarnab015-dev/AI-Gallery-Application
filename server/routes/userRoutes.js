const express = require('express');
const router = express.Router();
const { getUserProfile, updateUserProfile, changePassword } = require('../controllers/userController');
const { checkUser } = require('../middleware/authMiddleware');

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     summary: Get user profile details
 *     tags: [Users]
 *     parameters:
 *       - in: header
 *         name: x-user-id
 *         required: true
 *         description: The MongoDB User ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User profile details
 *   put:
 *     summary: Update user profile
 *     tags: [Users]
 *     parameters:
 *       - in: header
 *         name: x-user-id
 *         required: true
 *         description: The MongoDB User ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 * 
 * /api/users/me/change-password:
 *   put:
 *     summary: Change user password
 *     tags: [Users]
 *     parameters:
 *       - in: header
 *         name: x-user-id
 *         required: true
 *         description: The MongoDB User ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               currentPassword:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password changed successfully
 */

// Apply the checkUser middleware to all these routes!
router.get('/me', checkUser, getUserProfile);
router.put('/me', checkUser, updateUserProfile);
router.put('/me/change-password', checkUser, changePassword);

module.exports = router;