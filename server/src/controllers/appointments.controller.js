import mongoose from 'mongoose';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import { findDoctorSlots } from '../services/slots.service.js';
import {
  canChange,
  checkBookingRules,
  countUpcoming,
  createAppointment,
  hasBookingWithDoctorOnDay,
  isDuplicateKey,
  splitAppointments,
} from '../services/booking.service.js';
import { notify } from '../services/notify.service.js';
import { findMyDoctor } from './schedule.controller.js';
import { todayString } from '../utils/dates.js';

// POST /api/appointments  { doctorId, date, startTime, reason }   (US-04)
// A receptionist also sends patientId to book for a walk-in patient (US-10).
// The body is already checked in appointments.routes.js
export async function bookAppointment(req, res, next) {
  try {
    const { doctorId, date, startTime, reason, patientId } = req.body;

    let patient = req.user;
    if (req.user.role === 'receptionist') {
      if (!patientId) return res.status(400).json({ message: 'Please choose a patient' });
      patient = await User.findOne({ _id: patientId, role: 'patient', isActive: true });
      if (!patient) return res.status(404).json({ message: 'Patient not found' });
    }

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
      bookedBy: req.user._id, // the receptionist, for a front-desk booking
    });

    // The booking is saved even if the email fails, so we don't wait for it.
    // notify() logs the email in notifications as Sent or Failed (US-08).
    notify('Confirmation', { ...appointment.toObject(), patient, doctor });

    res.status(201).json({
      _id: appointment._id,
      reference: appointment.reference,
      date: appointment.date,
      startTime: appointment.startTime,
      reason: appointment.reason,
      status: appointment.status,
      doctor: { _id: doctor._id, name: doctor.user.name, department: doctor.department.name },
      patient: { _id: patient._id, name: patient.name },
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
      canChange: canChange(a), // false within 2 hours of the start -> buttons disabled (US-06)
      doctor: { _id: a.doctor._id, name: a.doctor.user.name, specialty: a.doctor.specialty, department: a.doctor.department.name },
    }));

    res.json(splitAppointments(list));
  } catch (err) {
    next(err);
  }
}

const TOO_LATE = 'Less than 2 hours to go, please call the hospital to change this appointment';

// Finds an appointment of the logged-in patient that can still be changed online.
// Sends the error response and returns null if not.
async function findChangeable(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: 'Appointment not found' });
    return null;
  }
  const appointment = await Appointment.findById(req.params.id);
  // Someone else's appointment is treated as "not found"
  if (!appointment || !appointment.patient.equals(req.user._id)) {
    res.status(404).json({ message: 'Appointment not found' });
    return null;
  }
  if (appointment.status !== 'Booked') {
    res.status(400).json({ message: `This appointment is already ${appointment.status}` });
    return null;
  }
  if (!canChange(appointment)) {
    res.status(400).json({ message: TOO_LATE });
    return null;
  }
  return appointment;
}

// PATCH /api/appointments/:id/cancel   (US-06)
// Cancelled appointments are left out of the unique index, so the slot is free again
export async function cancelAppointment(req, res, next) {
  try {
    const appointment = await findChangeable(req, res);
    if (!appointment) return;

    appointment.status = 'Cancelled';
    await appointment.save();
    res.json({ message: 'Appointment cancelled', _id: appointment._id, status: appointment.status });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/appointments/:id/reschedule  { date, startTime }   (US-06)
// Moves the appointment to another free slot with the same doctor. The old slot is released
// because the same record now has the new date and time.
export async function rescheduleAppointment(req, res, next) {
  try {
    const appointment = await findChangeable(req, res);
    if (!appointment) return;

    const { date, startTime } = req.body;
    if (date === appointment.date && startTime === appointment.startTime) {
      return res.status(400).json({ message: 'Please pick a different time' });
    }

    const { slots } = await findDoctorSlots(appointment.doctor, date);
    const slot = slots.find((s) => s.time === startTime);
    if (!slot) return res.status(400).json({ message: 'The doctor is not available at this time' });
    if (slot.status === 'past') return res.status(400).json({ message: 'This time has already passed' });
    if (slot.status === 'booked') return res.status(409).json({ message: 'Slot just taken' });

    // Still only 1 appointment with this doctor per day
    if (await hasBookingWithDoctorOnDay(req.user._id, appointment.doctor, date, appointment._id)) {
      return res.status(409).json({ message: 'You already have an appointment with this doctor on this day' });
    }

    appointment.date = date;
    appointment.startTime = startTime;
    try {
      await appointment.save();
    } catch (err) {
      // Someone booked the new slot a moment before us
      if (isDuplicateKey(err, 'startTime')) return res.status(409).json({ message: 'Slot just taken' });
      throw err;
    }

    res.json({ message: 'Appointment moved', _id: appointment._id, date: appointment.date, startTime: appointment.startTime });
  } catch (err) {
    next(err);
  }
}

// GET /api/appointments/doctor/today   (US-07)
// The logged-in doctor's appointments for today, in time order
export async function doctorToday(req, res, next) {
  try {
    const doctor = await findMyDoctor(req, res);
    if (!doctor) return;

    const date = todayString();
    const appointments = await Appointment.find({ doctor: doctor._id, date })
      .select('reference date startTime reason status patient')
      .populate('patient', 'name phone')
      .sort({ startTime: 1 })
      .lean();

    res.json({ date, appointments });
  } catch (err) {
    next(err);
  }
}

// GET /api/appointments/today   (US-10)
// Every doctor's appointments for today, for the front desk check-in list
export async function frontDeskToday(req, res, next) {
  try {
    const date = todayString();
    const appointments = await Appointment.find({ date, status: { $ne: 'Cancelled' } })
      .select('reference date startTime reason status patient doctor')
      .populate('patient', 'name phone')
      .populate({ path: 'doctor', select: 'user department', populate: [
        { path: 'user', select: 'name' },
        { path: 'department', select: 'name' },
      ] })
      .sort({ startTime: 1 })
      .lean();

    const list = appointments.map((a) => ({
      _id: a._id,
      reference: a.reference,
      startTime: a.startTime,
      reason: a.reason,
      status: a.status,
      patient: a.patient,
      doctor: { _id: a.doctor._id, name: a.doctor.user.name, department: a.doctor.department.name },
    }));
    res.json({ date, appointments: list });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/appointments/:id/status  { status }
// Doctor: Completed or NoShow on their own list, for today or an earlier day (US-07).
// Receptionist: CheckedIn when a booked patient arrives today (US-10).
export async function updateStatus(req, res, next) {
  try {
    if (req.user.role === 'receptionist') return await checkIn(req, res);

    const { status } = req.body;
    if (!['Completed', 'NoShow'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Completed or NoShow' });
    }

    const doctor = await findMyDoctor(req, res);
    if (!doctor) return;

    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Appointment not found' });
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment || !appointment.doctor.equals(doctor._id)) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    if (!['Booked', 'CheckedIn'].includes(appointment.status)) {
      return res.status(400).json({ message: `This appointment is already ${appointment.status}` });
    }
    if (appointment.date > todayString()) {
      return res.status(400).json({ message: 'You can only mark visits from today or earlier' });
    }

    appointment.status = status;
    await appointment.save();
    res.json({ _id: appointment._id, status: appointment.status });
  } catch (err) {
    next(err);
  }
}

// Receptionist marks a patient as arrived. The doctor's daily list then shows them as Checked in.
async function checkIn(req, res) {
  if (req.body.status !== 'CheckedIn') {
    return res.status(403).json({ message: 'The front desk can only check patients in' });
  }
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Appointment not found' });

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
  if (appointment.status !== 'Booked') {
    return res.status(400).json({ message: `This appointment is already ${appointment.status}` });
  }
  if (appointment.date !== todayString()) {
    return res.status(400).json({ message: 'Patients can only be checked in on the day of the appointment' });
  }

  appointment.status = 'CheckedIn';
  await appointment.save();
  res.json({ _id: appointment._id, status: appointment.status });
}
