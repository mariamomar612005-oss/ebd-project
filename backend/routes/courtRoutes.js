const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { ownerOnly } = require('../middleware/ownerMiddleware');
const {
  getCourts,
  createCourt,
  updateRate,
  toggleMaintenance,
  getBookedSlots,
  deleteCourt
} = require('../controllers/courtController');

// Any logged-in user can see the courts
router.get('/', protect, getCourts);

// Only venue managers can change them
router.post('/', protect, ownerOnly, createCourt);
router.patch('/:id/rate', protect, ownerOnly, updateRate);
router.patch('/:id/maintenance', protect, ownerOnly, toggleMaintenance);
router.get('/:id/booked', protect, ownerOnly, getBookedSlots);
router.delete('/:id', protect, ownerOnly, deleteCourt);

module.exports = router;
