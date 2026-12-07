// Today's date in the user's own time zone, as "YYYY-MM-DD".
// (toISOString() would use UTC, which is the wrong day late at night in Cairo.)
export function getToday() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}
