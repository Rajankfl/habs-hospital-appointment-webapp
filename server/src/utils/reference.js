// Booking reference like HABS-20261204-0012
// date is the appointment date (YYYY-MM-DD), seq is the booking number for that day
export function makeReference(date, seq) {
  return `HABS-${date.replaceAll('-', '')}-${String(seq).padStart(4, '0')}`;
}
