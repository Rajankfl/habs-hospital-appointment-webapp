import Appointment from '../models/Appointment.js';
// populate() below needs these models loaded, also when the job runs on its own (npm run reminders)
import '../models/User.js';
import '../models/Doctor.js';
import '../models/Department.js';
import { addDays, minutesUntil, todayString } from '../utils/dates.js';
import { notify } from './notify.service.js';

const DAY_MINUTES = 24 * 60;

// FR-17: a Booked appointment gets its reminder once it is 24 hours away or less.
// The job runs every hour, so a reminder that failed is tried again next hour.
export function isDueForReminder(appointment, now = new Date()) {
  if (appointment.status !== 'Booked' || appointment.reminderSent) return false;
  const minutesLeft = minutesUntil(appointment.date, appointment.startTime, now);
  return minutesLeft > 0 && minutesLeft <= DAY_MINUTES;
}

// UT-13: only today and tomorrow can be inside the next 24 hours
export async function findDueReminders(now = new Date()) {
  const today = todayString(now);
  const candidates = await Appointment.find({
    status: 'Booked',
    reminderSent: false,
    date: { $gte: today, $lte: addDays(today, 1) },
  });
  return candidates.filter((a) => isDueForReminder(a, now));
}

// Sends the due reminders. reminderSent is set first, so two runs at the same time
// can't both email the same patient; it is set back to false if the email fails.
export async function runReminders(now = new Date()) {
  const due = await findDueReminders(now);
  let sent = 0;

  for (const { _id } of due) {
    const claimed = await Appointment.findOneAndUpdate({ _id, reminderSent: false }, { reminderSent: true });
    if (!claimed) continue; // another run took it

    let ok = false;
    try {
      const appointment = await Appointment.findById(_id)
        .populate('patient', 'name email')
        .populate({ path: 'doctor', populate: [{ path: 'user', select: 'name' }, { path: 'department', select: 'name' }] });
      // walk-in patient with no email (US-10): nothing to send, and don't try again next hour
      if (!appointment.patient.email) continue;
      ok = await notify('Reminder', appointment);
    } catch (err) {
      console.error(`Reminder for appointment ${_id} failed:`, err.message);
    }

    if (ok) sent++;
    else await Appointment.updateOne({ _id }, { reminderSent: false }); // try again next hour
  }

  return { due: due.length, sent };
}
