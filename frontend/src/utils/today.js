// Today's date in the user's own time zone, as "YYYY-MM-DD".
// (toISOString() would use UTC, which is the wrong day late at night in Cairo.)
export function getToday() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

// True if this slot (e.g. "18:00-19:00") on this date has already started
export function isPastSlot(date, timeSlot) {
  const today = getToday();
  if (date < today) return true;
  if (date > today) return false;
  return Number(timeSlot.slice(0, 2)) <= new Date().getHours();
}
