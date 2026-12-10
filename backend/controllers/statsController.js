const User = require('../models/User');
const Booking = require('../models/Booking');
const Match = require('../models/Match');
const Review = require('../models/Review');
const { isPastSlot } = require('../utils/timeSlots');

// Player dashboard: a summary of the logged-in player's activity
exports.getPlayerStats = async (req, res) => {
  try {
    const userId = req.user._id;

    // Ranking: 1 + the number of players with a higher skill rating
    const higher = await User.countDocuments({
      role: 'player',
      skillRating: { $gt: req.user.skillRating }
    });
    const totalPlayers = await User.countDocuments({ role: 'player' });

    // Matches the player hosted or joined
    const matches = await Match.find({
      $or: [{ hostId: userId }, { joinedPlayers: userId }]
    }).populate('bookingId', 'date timeSlot');

    const played = matches.filter(
      (m) => m.bookingId && isPastSlot(m.bookingId.date, m.bookingId.timeSlot)
    );

    // The player's bookings that are still to come, soonest first
    const bookings = await Booking.find({ userId })
      .populate('courtId', 'name venueName')
      .sort({ date: 1, timeSlot: 1 });

    const upcoming = bookings.filter((b) => !isPastSlot(b.date, b.timeSlot));

    const ratingsReceived = await Review.countDocuments({ targetUserId: userId });

    res.status(200).json({
      skillRating: req.user.skillRating,
      rank: higher + 1,
      totalPlayers,
      matchesPlayed: played.length,
      upcomingMatches: matches.length - played.length,
      totalBookings: bookings.length,
      ratingsReceived,
      upcomingBookings: upcoming.slice(0, 3)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
