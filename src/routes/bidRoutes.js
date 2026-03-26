const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const bidController = require('../controllers/bidController');

/**
 * @swagger
 * tags:
 *   name: Bidding
 *   description: Alumni bidding system
 */

/**
 * @swagger
 * /api/bids/tomorrow:
 *   get:
 *     summary: View tomorrow slot info
 *     tags: [Bidding]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tomorrow slot information
 */
router.get('/tomorrow', protect, bidController.viewTomorrowSlot);

/**
 * @swagger
 * /api/bids/place:
 *   post:
 *     summary: Place a bid for tomorrow slot
 *     tags: [Bidding]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *                 example: 250
 *     responses:
 *       201:
 *         description: Bid placed, returns WINNING or NOT_WINNING status
 *       400:
 *         description: Validation error or monthly limit reached
 */
router.post('/place', protect, bidController.placeBid);

/**
 * @swagger
 * /api/bids/update:
 *   put:
 *     summary: Update bid amount (increase only)
 *     tags: [Bidding]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *                 example: 350
 *     responses:
 *       200:
 *         description: Bid updated successfully
 *       400:
 *         description: New amount must be higher than current bid
 */
router.put('/update', protect, bidController.updateBid);

/**
 * @swagger
 * /api/bids/cancel:
 *   delete:
 *     summary: Cancel active bid for tomorrow
 *     tags: [Bidding]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Bid cancelled successfully
 *       404:
 *         description: No active bid found
 */
router.delete('/cancel', protect, bidController.cancelBid);

/**
 * @swagger
 * /api/bids/status:
 *   get:
 *     summary: Check if currently winning (blind - no amounts shown)
 *     tags: [Bidding]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Returns WINNING or NOT_WINNING status
 */
router.get('/status', protect, bidController.getBidStatus);

/**
 * @swagger
 * /api/bids/history:
 *   get:
 *     summary: View my bid history
 *     tags: [Bidding]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all my bids
 */
router.get('/history', protect, bidController.getBidHistory);

/**
 * @swagger
 * /api/bids/monthly-limit:
 *   get:
 *     summary: Check monthly limit status
 *     tags: [Bidding]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Returns used, max and remaining slots this month
 */
router.get('/monthly-limit', protect, bidController.getMonthlyLimit);

module.exports = router;
