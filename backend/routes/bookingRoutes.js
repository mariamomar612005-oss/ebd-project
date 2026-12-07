
const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');

const {
  getMyBookings,
  getAvailableSlots,
  createBooking
} = require('../controllers/bookingController');

// Get available slots for a selected court and date
router.get('/available', protect, getAvailableSlots);

// Get all bookings made by the logged-in player
router.get('/my', protect, getMyBookings);

// Create a new booking
router.post('/', protect, createBooking);

module.exports = router;
