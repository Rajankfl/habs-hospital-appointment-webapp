import Doctor from '../models/Doctor.js';
import Schedule from '../models/Schedule.js';
import { findClashes } from '../services/schedule.service.js';
import { sendMail } from '../services/mail.service.js';
import { formatDateLong, todayString } from '../utils/dates.js';

const DEFAULT_SCHEDULE = { workingDays: [0, 1, 2, 3, 4, 5], startTime: '09:00', endTime: '13:00', slotMinutes: 20, leaveDates: [] };

// The doctor profile of the logged-in doctor user
export async function findMyDoctor(req, res) {
  const doctor = await Doctor.findOne({ user: req.user._id }).populate('user', 'name');
  if (!doctor) res.status(404).json({ message: 'No doctor profile is linked to this account' });
  return doctor;
}

function pickSchedule(s) {
  return { workingDays: s.workingDays, startTime: s.startTime, endTime: s.endTime, slotMinutes: s.slotMinutes, leaveDates: s.leaveDates };
}

function cancelledEmail(appointment, doctorName) {
  return {
    to: appointment.patient.email,
    subject: `Appointment cancelled - ${appointment.reference}`,
    text: [
      `Dear ${appointment.patient.name},`,
      '',
      `We are sorry, ${doctorName} is not available on ${formatDateLong(appointment.date)} at ${appointment.startTime},`,
      'so your appointment has been cancelled.',
      '',
      `Reference: ${appointment.reference}`,
      '',
      'Please log in to HABS to book a new time, or call the hospital if you need help.',
      '',
      'HABS Hospital',
    ].join('\n'),
  };
}

// GET /api/schedule/me   (US-07)
export async function getMySchedule(req, res, next) {
  try {
    const doctor = await findMyDoctor(req, res);
    if (!doctor) return;

    const schedule = await Schedule.findOne({ doctor: doctor._id });
    res.json(schedule ? pickSchedule(schedule) : DEFAULT_SCHEDULE);
  } catch (err) {
    next(err);
  }
}

// PUT /api/schedule/me?confirm=true   (US-07)
// Body is checked in schedule.routes.js. If upcoming bookings no longer fit the new
// hours or fall on a leave day, the first call answers 409 with the list.
// When the doctor confirms, the schedule is saved and those bookings are cancelled
// and the patients get an email.
export async function updateMySchedule(req, res, next) {
  try {
    const doctor = await findMyDoctor(req, res);
    if (!doctor) return;

    // Leave dates: no duplicates, and old ones that have passed are dropped
    const today = todayString();
    const leaveDates = [...new Set(req.body.leaveDates || [])].filter((d) => d >= today).sort();
    const newSchedule = { ...pickSchedule(req.body), leaveDates };

    const clashes = await findClashes(doctor._id, newSchedule);
    const affected = clashes.map((a) => ({
      _id: a._id,
      reference: a.reference,
      date: a.date,
      startTime: a.startTime,
      patient: { name: a.patient.name, phone: a.patient.phone },
    }));

    if (clashes.length > 0 && req.query.confirm !== 'true') {
      return res.status(409).json({
        message: `${clashes.length} booked appointment(s) clash with the new schedule`,
        clashes: affected,
      });
    }

    await Schedule.findOneAndUpdate(
      { doctor: doctor._id },
      { doctor: doctor._id, ...newSchedule },
      { upsert: true, runValidators: true },
    );

    for (const appointment of clashes) {
      appointment.status = 'Cancelled';
      await appointment.save();
      sendMail(cancelledEmail(appointment, doctor.user.name)).catch((err) =>
        console.error(`Cancel email for ${appointment.reference} failed:`, err.message),
      );
    }

    res.json({ message: 'Schedule saved', schedule: newSchedule, cancelled: affected });
  } catch (err) {
    next(err);
  }
}
