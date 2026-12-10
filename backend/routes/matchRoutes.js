const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { playerOnly } = require('../middleware/ownerMiddleware');

const {
    getOpenMatches,
    joinMatch,
    leaveMatch,
    createMatch
} = require('../controllers/matchController');

// Get all open matches
router.get('/', protect, playerOnly, getOpenMatches);
// Create an open match
router.post('/', protect, playerOnly, createMatch);

// Join an open match
router.post('/:id/join', protect, playerOnly, joinMatch);

// Leave a match you joined
router.post('/:id/leave', protect, playerOnly, leaveMatch);

module.exports = router;