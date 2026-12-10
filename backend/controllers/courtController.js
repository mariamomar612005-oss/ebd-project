const mongoose = require('mongoose');
const Court = require('../models/Court');
const Booking = require('../models/Booking');
const { TIME_SLOTS } = require('../utils/timeSlots');

// A rate must be a real number above 0
const isValidRate = (rate) => !isNaN(parseFloat(rate)) && Number(rate) > 0;

// A date must look like "2026-12-07"
const isValidDate = (date) => /^\d{4}-\d{2}-\d{2}$/.test(date || '');

// Finds a court only if it belongs to the logged-in manager
const findOwnCourt = (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) return null;
  return Court.findOne({ _id: req.params.id, ownerId: req.user._id });
};

// 1. Get courts
//    A venue manager only sees their own courts.
//    A player sees every court, so they can book one.
exports.getCourts = async (req, res) => {
  try {
    const filter = req.user.role === 'owner' ? { ownerId: req.user._id } : {};
    const courts = await Court.find(filter).sort({ venueName: 1, name: 1 });
    res.status(200).json(courts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. Create a new court (venue manager)
exports.createCourt = async (req, res) => {
  try {
    const { name, venueName, hourlyRate, isIndoor } = req.body;

    if (!name || !name.trim() || !venueName || !venueName.trim()) {
      return res.status(400).json({ message: 'Court name and venue name are required' });
    }
    if (!isValidRate(hourlyRate)) {
      return res.status(400).json({ message: 'Hourly rate must be a number more than 0' });
    }

    const court = await Court.create({
      ownerId: req.user._id, // the logged-in manager owns this court
      name: name.trim(),
      venueName: venueName.trim(),
      hourlyRate: Number(hourlyRate),
      isIndoor: isIndoor === true
    });

    res.status(201).json(court);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. Update a court's hourly rate (venue manager)
exports.updateRate = async (req, res) => {
  try {
    const { hourlyRate } = req.body;
    if (!isValidRate(hourlyRate)) {
      return res.status(400).json({ message: 'Hourly rate must be a number more than 0' });
    }

    const court = await findOwnCourt(req);
    if (!court) {
      return res.status(404).json({ message: 'Court not found' });
    }

    court.hourlyRate = Number(hourlyRate);
    await court.save();

    res.status(200).json(court);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 4. Block or unblock one time slot for maintenance (venue manager)
//    If the slot is already blocked, we unblock it. If not, we block it.
exports.toggleMaintenance = async (req, res) => {
  try {
    const { date, timeSlot } = req.body;
    if (!isValidDate(date) || !TIME_SLOTS.includes(timeSlot)) {
      return res.status(400).json({ message: 'A valid date and time slot are required' });
    }

    const court = await findOwnCourt(req);
    if (!court) {
      return res.status(404).json({ message: 'Court not found' });
    }

    const index = court.maintenanceSlots.findIndex(
      (slot) => slot.date === date && slot.timeSlot === timeSlot
    );

    if (index === -1) {
      // A slot a player already booked cannot be blocked
      const booked = await Booking.findOne({ courtId: court._id, date, timeSlot });
      if (booked) {
        return res.status(409).json({ message: 'A player has already booked this slot' });
      }
      court.maintenanceSlots.push({ date, timeSlot }); // block it
    } else {
      court.maintenanceSlots.splice(index, 1); // unblock it
    }

    await court.save();
    res.status(200).json(court);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 5. Get the booked slots of one of my courts on a date (venue manager)
exports.getBookedSlots = async (req, res) => {
  try {
    const { date } = req.query;
    if (!isValidDate(date)) {
      return res.status(400).json({ message: 'A valid date is required' });
    }

    const court = await findOwnCourt(req);
    if (!court) {
      return res.status(404).json({ message: 'Court not found' });
    }

    const bookings = await Booking.find({ courtId: court._id, date });
    res.status(200).json(bookings.map((b) => b.timeSlot));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 6. Delete a court (venue manager)
exports.deleteCourt = async (req, res) => {
  try {
    const court = await findOwnCourt(req);
    if (!court) {
      return res.status(404).json({ message: 'Court not found' });
    }

    // Keep courts that players have booked, so their bookings stay valid
    const hasBookings = await Booking.exists({ courtId: court._id });
    if (hasBookings) {
      return res.status(409).json({ message: 'This court has bookings and cannot be deleted' });
    }

    await court.deleteOne();
    res.status(200).json({ message: 'Court deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
