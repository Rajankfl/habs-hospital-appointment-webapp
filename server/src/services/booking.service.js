import Appointment, { ACTIVE_STATUSES } from '../models/Appointment.js';
import { minutesToTime, minutesUntil, nowInMinutes, todayString } from '../utils/dates.js';
import { makeReference } from '../utils/reference.js';

export const MAX_UPCOMING = 3;
export const MIN_HOURS_TO_CHANGE = 2;

// Error with an HTTP status, picked up by errorHandler
export function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// FR-09: at most 3 upcoming appointments per patient and 1 per doctor per day
export function checkBookingRules({ upcomingCount, hasSameDoctorSameDay }) {
  if (upcomingCount >= MAX_UPCOMING) {
    throw httpError(409, `Limit of ${MAX_UPCOMING} upcoming appointments reached`);
  }
  if (hasSameDoctorSameDay) {
    throw httpError(409, 'You already have an appointment with this doctor on this day');
  }
}

// Booked or checked-in appointments that have not started yet
export function countUpcoming(patientId, now = new Date()) {
  const today = todayString(now);
  const time = minutesToTime(nowInMinutes(now));
  return Appointment.countDocuments({
    patient: patientId,
    status: { $in: ['Booked', 'CheckedIn'] },
    $or: [{ date: { $gt: today } }, { date: today, startTime: { $gt: time } }],
  });
}

// excludeId leaves out the appointment that is being moved (US-06)
export async function hasBookingWithDoctorOnDay(patientId, doctorId, date, excludeId = null) {
  const query = { patient: patientId, doctor: doctorId, date, status: { $in: ACTIVE_STATUSES } };
  if (excludeId) query._id = { $ne: excludeId };
  const found = await Appointment.exists(query);
  return Boolean(found);
}

// FR-12: a booked appointment can be moved or cancelled online only if it starts more than 2 hours from now
export function canChange(appointment, now = new Date()) {
  return appointment.status === 'Booked' && minutesUntil(appointment.date, appointment.startTime, now) > MIN_HOURS_TO_CHANGE * 60;
}

export function isDuplicateKey(err, field) {
  return err.code === 11000 && Boolean(err.keyPattern?.[field]);
}

// Saves the appointment with the next reference number for that day.
// If two bookings get the same reference at the same moment, try the next number.
// If the slot itself is already taken, the unique index fails -> 409 "Slot just taken".
export async function createAppointment(data) {
  const prefix = `HABS-${data.date.replaceAll('-', '')}-`;
  for (let attempt = 0; attempt < 5; attempt++) {
    const sameDay = await Appointment.countDocuments({ reference: { $regex: `^${prefix}` } });
    const reference = makeReference(data.date, sameDay + 1 + attempt);
    try {
      return await Appointment.create({ ...data, reference, status: 'Booked' });
    } catch (err) {
      if (isDuplicateKey(err, 'startTime')) throw httpError(409, 'Slot just taken');
      if (!isDuplicateKey(err, 'reference')) throw err;
    }
  }
  throw httpError(500, 'Could not create a booking reference, please try again');
}

// FR-11: splits a patient's appointments for the dashboard.
// Upcoming = Booked or Checked-in from today on, soonest first.
// History = everything else (Completed, Cancelled, No-show, or an old visit never marked), newest first.
export function splitAppointments(appointments, now = new Date()) {
  const today = todayString(now);
  const byDateTime = (a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`);
  const isUpcoming = (a) => ['Booked', 'CheckedIn'].includes(a.status) && a.date >= today;

  return {
    upcoming: appointments.filter(isUpcoming).sort(byDateTime),
    history: appointments.filter((a) => !isUpcoming(a)).sort((a, b) => byDateTime(b, a)),
  };
}
