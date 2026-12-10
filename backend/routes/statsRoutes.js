const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { playerOnly } = require('../middleware/ownerMiddleware');
const { getPlayerStats } = require('../controllers/statsController');

// Summary for the player's home page dashboard
router.get('/player', protect, playerOnly, getPlayerStats);

module.exports = router;
