// Dates are "YYYY-MM-DD" strings and times are "HH:mm", both in hospital local time.
// The server runs with TZ=Asia/Kathmandu (see .env), so the normal local Date methods give hospital time.

function pad(number) {
  return String(number).padStart(2, '0');
}

function toDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function toDateString(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayString(now = new Date()) {
  return toDateString(now);
}

// addDays('2026-12-31', 1) -> '2027-01-01'
export function addDays(dateString, days) {
  const date = toDate(dateString);
  date.setDate(date.getDate() + days);
  return toDateString(date);
}

// 0 = Sunday ... 6 = Saturday
export function dayOfWeek(dateString) {
  return toDate(dateString).getDay();
}

// true for a real calendar date like 2026-12-10, false for 2026-02-30 or 10/12/2026
export function isValidDateString(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && toDateString(toDate(value)) === value;
}

// '09:20' -> 560
export function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

// 560 -> '09:20'
export function minutesToTime(totalMinutes) {
  return `${pad(Math.floor(totalMinutes / 60))}:${pad(totalMinutes % 60)}`;
}

export function nowInMinutes(now = new Date()) {
  return now.getHours() * 60 + now.getMinutes();
}

// '2026-12-10' -> 'Thursday, 10 December 2026' (used in emails)
export function formatDateLong(dateString) {
  return toDate(dateString).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

// Minutes from now until a date + time (negative if it has passed)
export function minutesUntil(dateString, time, now = new Date()) {
  const [year, month, day] = dateString.split('-').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  const start = new Date(year, month - 1, day, hours, minutes);
  return (start - now) / 60000;
}
