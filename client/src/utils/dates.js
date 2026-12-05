// Dates are "YYYY-MM-DD" strings, the same format the API uses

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

export function todayString() {
  return toDateString(new Date());
}

export function addDays(dateString, days) {
  const date = toDate(dateString);
  date.setDate(date.getDate() + days);
  return toDateString(date);
}

// '2026-12-10' -> 'Thu, 10 Dec'
export function formatDate(dateString) {
  return toDate(dateString).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}
