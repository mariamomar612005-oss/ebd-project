
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Court = require('../models/Court');
const { TIME_SLOTS, isPastSlot } = require('../utils/timeSlots');


// Check that a date has the correct format
const isValidDate = (date) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return false;

  const parsed = new Date(`${date}T00:00:00.000Z`);
  return parsed.toISOString().startsWith(date);
};

// 1. Get all bookings made by the logged-in player
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      userId: req.user._id
    })
      .populate('courtId', 'name venueName')
      .sort({ date: 1, timeSlot: 1 });

    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve bookings'
    });
  }
};

// 2. Get available time slots for a court and date
exports.getAvailableSlots = async (req, res) => {
  try {
    const { courtId, date } = req.query;

    if (!mongoose.isValidObjectId(courtId) || !isValidDate(date)) {
      return res.status(400).json({
        message: 'A valid court and date are required'
      });
    }

    const court = await Court.findById(courtId);

    if (!court) {
      return res.status(404).json({
        message: 'Court not found'
      });
    }

    const existingBookings = await Booking.find({
      courtId,
      date
    });

    const bookedSlots = existingBookings.map(
      (booking) => booking.timeSlot
    );

    const maintenanceSlots = court.maintenanceSlots
      .filter((slot) => slot.date === date)
      .map((slot) => slot.timeSlot);

    const unavailableSlots = [...bookedSlots, ...maintenanceSlots];

    // Hide slots that are booked, blocked for maintenance, or already in the past
    const availableSlots = TIME_SLOTS.filter(
      (slot) => !unavailableSlots.includes(slot) && !isPastSlot(date, slot)
    );

    res.status(200).json({
      availableSlots,
      hourlyRate: court.hourlyRate
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve available slots'
    });
  }
};

// 3. Create a new booking
exports.createBooking = async (req, res) => {
  try {
    const { courtId, date, timeSlot } = req.body;

    if (!mongoose.isValidObjectId(courtId) ||
        !isValidDate(date) ||
        !TIME_SLOTS.includes(timeSlot)) {
      return res.status(400).json({
        message: 'Please provide a valid court, date and time slot'
      });
    }

    if (isPastSlot(date, timeSlot)) {
      return res.status(400).json({
        message: 'You cannot book a time that has already passed'
      });
    }

    const court = await Court.findById(courtId);

    if (!court) {
      return res.status(404).json({
        message: 'Court not found'
      });
    }

    // A player cannot be on two courts at the same time
    const playerBusy = await Booking.findOne({
      userId: req.user._id,
      date,
      timeSlot
    });

    if (playerBusy) {
      return res.status(409).json({
        message: 'You already have a booking at this date and time'
      });
    }

    const isUnderMaintenance = court.maintenanceSlots.some(
      (slot) => slot.date === date && slot.timeSlot === timeSlot
    );

    if (isUnderMaintenance) {
      return res.status(409).json({
        message: 'This time slot is unavailable due to maintenance'
      });
    }

    const existingBooking = await Booking.findOne({
      courtId,
      date,
      timeSlot
    });

    if (existingBooking) {
      return res.status(409).json({
        message: 'This time slot has already been booked'
      });
    }

    const booking = await Booking.create({
      userId: req.user._id,
      courtId,
      date,
      timeSlot,
      totalAmount: court.hourlyRate
    });

    res.status(201).json({
      message: 'Court booked successfully',
      booking
    });
    } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This time slot has already been booked'
      });
    }

    res.status(500).json({
      message: 'Failed to create booking'
    });
  }
};
