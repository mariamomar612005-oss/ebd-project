
const Match = require('../models/Match');
const Booking = require('../models/Booking');
const mongoose = require('mongoose');
const { isPastSlot } = require('../utils/timeSlots');

// 1. Get matches a player can see:
//    open matches, plus full matches they already joined (so they can leave).
//    Matches in the past, or whose slot the venue blocked, are hidden.
exports.getOpenMatches = async (req, res) => {
  try {
    const filter = {
      $or: [{ isFull: false }, { joinedPlayers: req.user._id }]
    };

    if (req.query.skillLevel) {
      filter.skillLevel = req.query.skillLevel;
    }

    const matches = await Match.find(filter)
      .populate('hostId', 'name skillRating')
      .populate({ path: 'bookingId', populate: { path: 'courtId', select: 'name venueName maintenanceSlots' } })
      .populate('joinedPlayers', 'name skillRating');

    const visible = matches.filter((match) => {
      const booking = match.bookingId;
      if (!booking || !booking.courtId) return false;
      if (isPastSlot(booking.date, booking.timeSlot)) return false;

      const blocked = booking.courtId.maintenanceSlots.some(
        (slot) => slot.date === booking.date && slot.timeSlot === booking.timeSlot
      );
      return !blocked;
    });

    res.status(200).json(visible);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. Join an open match
exports.joinMatch = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const match = await Match.findById(req.params.id).populate('bookingId');

    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    if (!match.bookingId || isPastSlot(match.bookingId.date, match.bookingId.timeSlot)) {
      return res.status(400).json({ message: 'This match has already started' });
    }

    const userId = req.user._id;

    if (match.hostId.toString() === userId.toString()) {
      return res.status(400).json({
        message: 'You cannot join your own match'
      });
    }

    if (match.isFull) {
      return res.status(400).json({
        message: 'This match is already full'
      });
    }

    const alreadyJoined = match.joinedPlayers.some(
      playerId => playerId.toString() === userId.toString()
    );

    if (alreadyJoined) {
      return res.status(400).json({
        message: 'You have already joined this match'
      });
    }

    if (match.joinedPlayers.length + 1 >= match.maxPlayers) {
      return res.status(400).json({
        message: 'No available slots in this match'
      });
    }

    match.joinedPlayers.push(userId);

    // Host counts as one player
    match.isFull =
      match.joinedPlayers.length + 1 >= match.maxPlayers;

    await match.save();

    res.status(200).json({
      message: 'Successfully joined the match',
      match
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// 3. Leave a match you joined (cancel join)
exports.leaveMatch = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const match = await Match.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const userId = req.user._id.toString();
    const index = match.joinedPlayers.findIndex((id) => id.toString() === userId);

    if (index === -1) {
      return res.status(400).json({ message: 'You have not joined this match' });
    }

    match.joinedPlayers.splice(index, 1);
    match.isFull = false; // a place is free again
    await match.save();

    res.status(200).json({ message: 'You left the match', match });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 4. Create a new open match
exports.createMatch = async (req, res) => {
  try {
    const data = req.body || {};

    // Check required fields
    if (!data.bookingId || typeof data.skillLevel !== 'string' || !data.skillLevel.trim()) {
      return res.status(400).json({
        message: 'bookingId and skillLevel are required'
      });
    }

    // Check that the booking ID is valid
    if (!mongoose.isValidObjectId(data.bookingId)) {
      return res.status(400).json({
        message: 'Invalid booking ID'
      });
    }

    // Default to 4 players if maxPlayers is not provided
    const maxPlayers = data.maxPlayers === undefined
      ? 4
      : Number(data.maxPlayers);

    if (!Number.isInteger(maxPlayers) || maxPlayers < 2 || maxPlayers > 4) {
      return res.status(400).json({
        message: 'maxPlayers must be between 2 and 4'
      });
    }

    // Find the booking in the database
    const booking = await Booking.findById(data.bookingId);

    if (!booking) {
      return res.status(404).json({
        message: 'Booking not found'
      });
    }

    // Make sure the logged-in user owns this booking
    if (booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You can only create a match for your own booking'
      });
    }

    if (isPastSlot(booking.date, booking.timeSlot)) {
      return res.status(400).json({
        message: 'This booking has already passed'
      });
    }

    // One open match per booking
    const existingMatch = await Match.exists({ bookingId: booking._id });
    if (existingMatch) {
      return res.status(409).json({
        message: 'A match already exists for this booking'
      });
    }

    // Create the match in MongoDB
    const match = await Match.create({
      hostId: req.user._id,
      bookingId: booking._id,
      skillLevel: data.skillLevel.trim(),
      maxPlayers: maxPlayers,
      joinedPlayers: [],
      costPerPlayer: Number((booking.totalAmount / maxPlayers).toFixed(2)),
      isFull: false
    });

    res.status(201).json({
      message: 'Open match created successfully',
      match
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};