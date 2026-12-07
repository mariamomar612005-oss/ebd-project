const Court = require('../models/Court');

// 1. Get all courts (any logged-in user, so players can book them too)
exports.getCourts = async (req, res) => {
  try {
    const courts = await Court.find().sort({ venueName: 1, name: 1 });
    res.status(200).json(courts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. Create a new court (venue manager)
exports.createCourt = async (req, res) => {
  try {
    const { name, venueName, hourlyRate, isIndoor } = req.body;

    if (!name || !venueName || hourlyRate === undefined || hourlyRate === '') {
      return res.status(400).json({ message: 'Name, venue name and hourly rate are required' });
    }
    if (Number(hourlyRate) <= 0) {
      return res.status(400).json({ message: 'Hourly rate must be more than 0' });
    }

    const court = await Court.create({
      name,
      venueName,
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
    if (!hourlyRate || Number(hourlyRate) <= 0) {
      return res.status(400).json({ message: 'Hourly rate must be more than 0' });
    }

    const court = await Court.findById(req.params.id);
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
    if (!date || !timeSlot) {
      return res.status(400).json({ message: 'Date and time slot are required' });
    }

    const court = await Court.findById(req.params.id);
    if (!court) {
      return res.status(404).json({ message: 'Court not found' });
    }

    const index = court.maintenanceSlots.findIndex(
      (slot) => slot.date === date && slot.timeSlot === timeSlot
    );

    if (index === -1) {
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

// 5. Delete a court (venue manager)
exports.deleteCourt = async (req, res) => {
  try {
    const court = await Court.findByIdAndDelete(req.params.id);
    if (!court) {
      return res.status(404).json({ message: 'Court not found' });
    }
    res.status(200).json({ message: 'Court deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
