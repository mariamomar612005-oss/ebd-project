const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { playerOnly } = require('../middleware/ownerMiddleware');
const { getPlayers, createReview, getReceived } = require('../controllers/reviewController');

router.get('/players', protect, playerOnly, getPlayers);
router.get('/received', protect, playerOnly, getReceived);
router.post('/', protect, playerOnly, createReview);

module.exports = router;
