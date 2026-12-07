const mongoose = require('mongoose');

const courtSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  venueName: { type: String, required: true },
  hourlyRate: { type: Number, required: true },
  isIndoor: { type: Boolean, default: false },
  maintenanceSlots: [{ date: String, timeSlot: String }]
}, { timestamps: true });

module.exports = mongoose.model('Court', courtSchema);
