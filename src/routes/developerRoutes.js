const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { checkApiKey } = require('../middleware/apiKeyMiddleware');
const {
  generateKey, listKeys, revokeKey,
  getKeyStats, getAlumniOfDay
} = require('../controllers/developerController');

/**
 * @swagger
 * tags:
 *   name: Developer
 *   description: API key management and public endpoints
 */

/**
 * @swagger
 * /api/developer/keys:
 *   post:
 *     summary: Generate a new API key
 *     tags: [Developer]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               keyName:
 *                 type: string
 *                 example: My AR Client Key
 *     responses:
 *       201:
 *         description: API key generated successfully
 *   get:
 *     summary: List all my API keys
 *     tags: [Developer]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of API keys
 */
router.post('/keys', protect, generateKey);
router.get('/keys', protect, listKeys);

/**
 * @swagger
 * /api/developer/keys/{keyId}:
 *   delete:
 *     summary: Revoke an API key
 *     tags: [Developer]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: keyId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: API key revoked successfully
 */
router.delete('/keys/:keyId', protect, revokeKey);

/**
 * @swagger
 * /api/developer/keys/{keyId}/stats:
 *   get:
 *     summary: View API key usage statistics
 *     tags: [Developer]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: keyId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Usage statistics for the key
 */
router.get('/keys/:keyId/stats', protect, getKeyStats);

/**
 * @swagger
 * /api/developer/alumni-of-day:
 *   get:
 *     summary: Get todays featured Alumni (requires API key)
 *     tags: [Developer]
 *     security:
 *       - apiKeyAuth: []
 *     responses:
 *       200:
 *         description: Todays featured alumni profile
 *       401:
 *         description: Invalid or missing API key
 *       404:
 *         description: No alumni of the day selected yet
 */
router.get('/alumni-of-day', checkApiKey, getAlumniOfDay);

module.exports = router;
