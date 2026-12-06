import Notification from '../models/Notification.js';
import { sendMail } from './mail.service.js';
import { formatDateLong } from '../utils/dates.js';

// Email texts. appointment needs patient (name, email) and doctor (user.name, department.name) populated.
function details(appointment) {
  return [
    `Reference: ${appointment.reference}`,
    `Doctor: ${appointment.doctor.user.name} (${appointment.doctor.department.name})`,
    `Date: ${formatDateLong(appointment.date)}`,
    `Time: ${appointment.startTime}`,
  ];
}

const templates = {
  Confirmation: (a) => ({
    subject: `Appointment confirmed - ${a.reference}`,
    lines: ['Your appointment is booked.', '', ...details(a), `Reason: ${a.reason}`, '',
      'Please arrive 10 minutes early. To change or cancel, log in to HABS at least 2 hours before the appointment.'],
  }),
  Reminder: (a) => ({
    subject: `Reminder: appointment tomorrow - ${a.reference}`,
    lines: ['This is a reminder of your appointment in the next 24 hours.', '', ...details(a), '',
      'Please arrive 10 minutes early. If you cannot come, cancel it in HABS so someone else can have the slot.'],
  }),
  Cancelled: (a) => ({
    subject: `Appointment cancelled - ${a.reference}`,
    lines: ['We are sorry, the hospital has cancelled this appointment because the doctor is not available.', '',
      ...details(a), '', 'Please log in to HABS to book a new time, or call the hospital if you need help.'],
  }),
  Moved: (a) => ({
    subject: `Appointment moved - ${a.reference}`,
    lines: ['The hospital has moved your appointment. The new time is:', '', ...details(a), '',
      'If this time does not suit you, log in to HABS to change it or call the hospital.'],
  }),
};

// Sends one email to the patient and logs it in notifications as Sent or Failed.
// Never throws, so a mail problem can't break a booking. Returns true if it was sent.
export async function notify(type, appointment) {
  const to = appointment.patient.email;
  // a walk-in patient may have no email (US-10) - nothing to send
  if (!to) return false;

  const { subject, lines } = templates[type](appointment);
  const text = [`Dear ${appointment.patient.name},`, '', ...lines, '', 'HABS Hospital'].join('\n');

  let status = 'Sent';
  let error = '';
  try {
    await sendMail({ to, subject, text });
  } catch (err) {
    status = 'Failed';
    error = err.message;
    console.error(`${type} email for ${appointment.reference} failed:`, err.message);
  }

  try {
    await Notification.create({ appointment: appointment._id, to, type, status, error });
  } catch (err) {
    console.error('Could not log notification:', err.message);
  }
  return status === 'Sent';
}
