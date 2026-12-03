import Schedule from '../models/Schedule.js';
import Appointment, { ACTIVE_STATUSES } from '../models/Appointment.js';
import { addDays, dayOfWeek, minutesToTime, nowInMinutes, timeToMinutes, todayString } from '../utils/dates.js';

// Patients can look at (and later book) today and the next 29 days
export const DAYS_AHEAD = 30;

export function isBookableDate(date, now = new Date()) {
  const today = todayString(now);
  return date >= today && date <= addDays(today, DAYS_AHEAD - 1);
}

// Every slot start time in the working hours.
// 09:00-10:00 with 20 minute slots -> ['09:00', '09:20', '09:40']
export function generateSlots(schedule) {
  const slots = [];
  const end = timeToMinutes(schedule.endTime);
  for (let start = timeToMinutes(schedule.startTime); start + schedule.slotMinutes <= end; start += schedule.slotMinutes) {
    slots.push(minutesToTime(start));
  }
  return slots;
}

export function isOnLeave(schedule, date) {
  return schedule.leaveDates.includes(date);
}

export function isWorkingDay(schedule, date) {
  return schedule.workingDays.includes(dayOfWeek(date));
}

// Each slot of the day with a status: 'free', 'booked' or 'past'.
// A day off or a leave day has no slots at all.
export function getSlotStatuses(schedule, date, bookedTimes, now = new Date()) {
  if (!isWorkingDay(schedule, date) || isOnLeave(schedule, date)) return [];

  const today = todayString(now);
  const currentMinutes = nowInMinutes(now);

  return generateSlots(schedule).map((time) => {
    const isPast = date < today || (date === today && timeToMinutes(time) <= currentMinutes);
    if (isPast) return { time, status: 'past' };
    if (bookedTimes.includes(time)) return { time, status: 'booked' };
    return { time, status: 'free' };
  });
}

// Only the times that can still be booked
export function getFreeSlots(schedule, date, bookedTimes, now = new Date()) {
  return getSlotStatuses(schedule, date, bookedTimes, now)
    .filter((slot) => slot.status === 'free')
    .map((slot) => slot.time);
}

// Loads the schedule and the bookings for one doctor and date, then works out the slots.
// Returns { slots, message } - message explains an empty day.
export async function findDoctorSlots(doctorId, date) {
  const schedule = await Schedule.findOne({ doctor: doctorId });
  if (!schedule) return { slots: [], message: 'This doctor has no working hours set yet' };
  if (isOnLeave(schedule, date)) return { slots: [], message: 'The doctor is on leave on this day' };
  if (!isWorkingDay(schedule, date)) return { slots: [], message: 'The doctor does not work on this day' };

  const bookings = await Appointment.find({ doctor: doctorId, date, status: { $in: ACTIVE_STATUSES } }).select('startTime');
  const bookedTimes = bookings.map((booking) => booking.startTime);

  const slots = getSlotStatuses(schedule, date, bookedTimes);
  const hasFreeSlot = slots.some((slot) => slot.status === 'free');
  return { slots, message: hasFreeSlot ? '' : 'No free slots on this day' };
}
