import mongoose from 'mongoose';
import { matchedData } from 'express-validator';
import Department from '../models/Department.js';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import { findDoctorSlots } from '../services/slots.service.js';

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// "contains, ignore case" - safe to use with text typed by the user
function containsText(text) {
  return new RegExp(escapeRegex(text), 'i');
}

// Builds the Mongo filter for the doctor search. Empty fields are ignored.
// department can be a department id or a department name ("Cardiology").
export async function buildDoctorQuery({ department, specialty, q }) {
  const query = { isActive: true };

  // doctors in a deactivated department are hidden too (US-09)
  const activeDepartments = await Department.find({ isActive: true }).distinct('_id');
  query.department = { $in: activeDepartments };

  if (department) {
    let deptId = null; // unknown name -> no results
    if (mongoose.isValidObjectId(department)) {
      deptId = department;
    } else {
      const dept = await Department.findOne({ name: new RegExp(`^${escapeRegex(department)}$`, 'i') });
      if (dept) deptId = dept._id;
    }
    query.department = activeDepartments.some((id) => id.equals(deptId)) ? deptId : null;
  }

  if (specialty) query.specialty = containsText(specialty);

  if (q) {
    const users = await User.find({ role: 'doctor', name: containsText(q) }).select('_id');
    query.user = { $in: users.map((u) => u._id) };
  }

  return query;
}

// GET /api/departments
export async function listDepartments(req, res, next) {
  try {
    const departments = await Department.find({ isActive: true }).sort('name').select('name description');
    res.json(departments);
  } catch (err) {
    next(err);
  }
}

// GET /api/doctors?department=&specialty=&q=
export async function searchDoctors(req, res, next) {
  try {
    // matchedData gives the trimmed values checked in doctors.routes.js
    const query = await buildDoctorQuery(matchedData(req, { locations: ['query'] }));
    const doctors = await Doctor.find(query)
      .populate('user', 'name')
      .populate('department', 'name')
      .select('-__v -createdAt -updatedAt');
    doctors.sort((a, b) => a.user.name.localeCompare(b.user.name));
    res.json(doctors);
  } catch (err) {
    next(err);
  }
}

// GET /api/doctors/:id
export async function getDoctor(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Doctor not found' });

    const doctor = await Doctor.findOne({ _id: req.params.id, isActive: true })
      .populate('user', 'name')
      .populate('department', 'name')
      .select('-__v -createdAt -updatedAt');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    res.json(doctor);
  } catch (err) {
    next(err);
  }
}

// GET /api/doctors/:id/slots?date=YYYY-MM-DD
// The date is already checked in doctors.routes.js (real date, within the next 30 days)
export async function getDoctorSlots(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Doctor not found' });

    const doctor = await Doctor.findOne({ _id: req.params.id, isActive: true }).select('_id');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const { date } = req.query;
    const { slots, message } = await findDoctorSlots(doctor._id, date);
    res.json({ date, slots, message });
  } catch (err) {
    next(err);
  }
}
