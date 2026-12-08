const mongoose = require('mongoose');
const Review = require('../models/Review');
const User = require('../models/User');
const Match = require('../models/Match');

const SCORE_FORMAT = /^\d+\s*[-–]\s*\d+(\s*,\s*\d+\s*[-–]\s*\d+)*$/;

// Find the ids of everyone who played in a match with this user
// (as the host or as a joined player)
const getMatchMateIds = async (userId) => {
  const matches = await Match.find({
    $or: [{ hostId: userId }, { joinedPlayers: userId }]
  });

  const ids = [];
  matches.forEach((match) => {
    const everyone = [match.hostId, ...match.joinedPlayers];
    everyone.forEach((id) => {
      const idText = String(id);
      if (idText !== String(userId) && !ids.includes(idText)) {
        ids.push(idText);
      }
    });
  });
  return ids;
};

exports.getPlayers = async (req, res) => {
  try {
    const ids = await getMatchMateIds(req.user._id);
    const players = await User.find({ _id: { $in: ids } }).select('name skillRating role');
    res.json(players);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createReview = async (req, res) => {
  try {
    const { targetUserId, rating, scoreLogged, comment } = req.body;
    if (!targetUserId || rating === undefined) {
      return res.status(400).json({ message: 'Choose a player and give a star rating' });
    }
    if (!mongoose.isValidObjectId(targetUserId)) {
      return res.status(400).json({ message: 'Invalid player' });
    }
    const stars = Number(rating);
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
      return res.status(400).json({ message: 'Rating must be a whole number from 1 to 5' });
    }
    if (String(targetUserId) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot rate yourself' });
    }
    if (scoreLogged && !SCORE_FORMAT.test(scoreLogged.trim())) {
      return res.status(400).json({ message: 'Score format example: 6-4, 6-2' });
    }
    const target = await User.findById(targetUserId);
    if (!target) return res.status(404).json({ message: 'Player not found' });

    // Only allow rating someone you actually played a match with
    const mateIds = await getMatchMateIds(req.user._id);
    if (!mateIds.includes(String(target._id))) {
      return res.status(403).json({ message: 'You can only rate players you played a match with' });
    }

    const review = await Review.create({
      reviewerId: req.user._id,
      targetUserId: target._id,
      rating: stars,
      scoreLogged: scoreLogged ? scoreLogged.trim() : undefined,
      comment: comment ? comment.trim() : undefined,
    });

    const agg = await Review.aggregate([
      { $match: { targetUserId: target._id } },
      { $group: { _id: null, avg: { $avg: '$rating' } } },
    ]);
    const skillRating = Math.round(agg[0].avg * 10) / 10;
    await User.findByIdAndUpdate(target._id, { skillRating });

    res.status(201).json({ review, skillRating });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getReceived = async (req, res) => {
  try {
    const reviews = await Review.find({ targetUserId: req.user._id })
      .populate('reviewerId', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};