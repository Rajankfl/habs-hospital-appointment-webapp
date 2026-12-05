import mongoose from 'mongoose';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import { findDoctorSlots } from '../services/slots.service.js';
import { checkBookingRules, countUpcoming, createAppointment, hasBookingWithDoctorOnDay, splitAppointments } from '../services/booking.service.js';
import { sendMail } from '../services/mail.service.js';
import { formatDateLong } from '../utils/dates.js';

function confirmationEmail(patient, doctor, appointment) {
  return {
    to: patient.email,
    subject: `Appointment confirmed - ${appointment.reference}`,
    text: [
      `Dear ${patient.name},`,
      '',
      'Your appointment is booked.',
      '',
      `Reference: ${appointment.reference}`,
      `Doctor: ${doctor.user.name} (${doctor.department.name})`,
      `Date: ${formatDateLong(appointment.date)}`,
      `Time: ${appointment.startTime}`,
      `Reason: ${appointment.reason}`,
      '',
      'Please arrive 10 minutes early. To change or cancel, log in to HABS at least 2 hours before the appointment.',
      '',
      'HABS Hospital',
    ].join('\n'),
  };
}

// POST /api/appointments  { doctorId, date, startTime, reason }   (US-04)
// The body is already checked in appointments.routes.js
export async function bookAppointment(req, res, next) {
  try {
    const { doctorId, date, startTime, reason } = req.body;
    const patient = req.user;

    if (!mongoose.isValidObjectId(doctorId)) return res.status(404).json({ message: 'Doctor not found' });
    const doctor = await Doctor.findOne({ _id: doctorId, isActive: true }).populate('user', 'name').populate('department', 'name');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    // The time must be one of the doctor's slots and still free
    const { slots } = await findDoctorSlots(doctor._id, date);
    const slot = slots.find((s) => s.time === startTime);
    if (!slot) return res.status(400).json({ message: 'The doctor is not available at this time' });
    if (slot.status === 'past') return res.status(400).json({ message: 'This time has already passed' });
    if (slot.status === 'booked') return res.status(409).json({ message: 'Slot just taken' });

    checkBookingRules({
      upcomingCount: await countUpcoming(patient._id),
      hasSameDoctorSameDay: await hasBookingWithDoctorOnDay(patient._id, doctor._id, date),
    });

    // The unique index on { doctor, date, startTime } makes sure only one of two
    // simultaneous requests for the same slot gets saved
    const appointment = await createAppointment({
      patient: patient._id,
      doctor: doctor._id,
      date,
      startTime,
      reason,
      bookedBy: patient._id,
    });

    // The booking is saved even if the email fails, so we don't wait for it
    sendMail(confirmationEmail(patient, doctor, appointment)).catch((err) =>
      console.error(`Confirmation email for ${appointment.reference} failed:`, err.message),
    );

    res.status(201).json({
      _id: appointment._id,
      reference: appointment.reference,
      date: appointment.date,
      startTime: appointment.startTime,
      reason: appointment.reason,
      status: appointment.status,
      doctor: { _id: doctor._id, name: doctor.user.name, department: doctor.department.name },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/appointments/me   (US-05)
// Only the logged-in patient's own appointments, split into upcoming and history
export async function myAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patient: req.user._id })
      .select('reference date startTime reason status doctor')
      .populate({ path: 'doctor', select: 'specialty user department', populate: [
        { path: 'user', select: 'name' },
        { path: 'department', select: 'name' },
      ] })
      .lean();

    const list = appointments.map((a) => ({
      _id: a._id,
      reference: a.reference,
      date: a.date,
      startTime: a.startTime,
      reason: a.reason,
      status: a.status,
      doctor: { _id: a.doctor._id, name: a.doctor.user.name, specialty: a.doctor.specialty, department: a.doctor.department.name },
    }));

    res.json(splitAppointments(list));
  } catch (err) {
    next(err);
  }
}
