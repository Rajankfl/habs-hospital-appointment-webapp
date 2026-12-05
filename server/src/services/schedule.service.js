import Appointment from '../models/Appointment.js';
import { minutesToTime, nowInMinutes, timeToMinutes, todayString } from '../utils/dates.js';
import { generateSlots, isOnLeave, isWorkingDay } from './slots.service.js';

// UT-16: working hours must end after they start and fit at least one slot
export function checkScheduleTimes({ startTime, endTime, slotMinutes }) {
  const minutes = timeToMinutes(endTime) - timeToMinutes(startTime);
  if (minutes <= 0) return 'End must be after start';
  if (minutes < slotMinutes) return 'Working hours are shorter than one slot';
  return null;
}

// true if the booked time is still one of the slots in the new schedule
export function fitsSchedule(schedule, date, startTime) {
  return isWorkingDay(schedule, date) && !isOnLeave(schedule, date) && generateSlots(schedule).includes(startTime);
}

// FR-15: upcoming Booked appointments that would no longer fit the new schedule
// (day off, leave day, outside the hours or not on a slot boundary any more)
export async function findClashes(doctorId, newSchedule, now = new Date()) {
  const today = todayString(now);
  const time = minutesToTime(nowInMinutes(now));
  const upcoming = await Appointment.find({
    doctor: doctorId,
    status: 'Booked',
    $or: [{ date: { $gt: today } }, { date: today, startTime: { $gt: time } }],
  })
    .populate('patient', 'name email phone')
    .sort({ date: 1, startTime: 1 });

  return upcoming.filter((a) => !fitsSchedule(newSchedule, a.date, a.startTime));
}
