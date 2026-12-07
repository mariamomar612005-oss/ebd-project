
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courtId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Court',
    required: true
  },
  date: {
    type: String,
    required: true
  },
  timeSlot: {
    type: String,
    required: true
  },
  totalAmount: {
    type: Number,
    required: true
  }
}, { timestamps: true });

// Prevent two bookings for the same court, date and time
bookingSchema.index(
  { courtId: 1, date: 1, timeSlot: 1 },
  { unique: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
