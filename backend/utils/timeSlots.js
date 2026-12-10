// Shared time helpers for courts, bookings and matches.

// The bookable one-hour slots, from "08:00-09:00" to "22:00-23:00"
const TIME_SLOTS = [];
for (let h = 8; h < 23; h++) {
  const start = String(h).padStart(2, '0') + ':00';
  const end = String(h + 1).padStart(2, '0') + ':00';
  TIME_SLOTS.push(`${start}-${end}`);
}

// Today's date on the server, as "YYYY-MM-DD"
const getToday = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

// True if this slot has already started (an earlier day, or earlier today)
const isPastSlot = (date, timeSlot) => {
  const today = getToday();
  if (date < today) return true;
  if (date > today) return false;
  const startHour = Number(timeSlot.slice(0, 2));
  return startHour <= new Date().getHours();
};

module.exports = { TIME_SLOTS, getToday, isPastSlot };
