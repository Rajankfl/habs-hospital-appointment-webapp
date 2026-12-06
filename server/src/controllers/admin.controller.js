import bcrypt from 'bcryptjs';
import { matchedData } from 'express-validator';
import { Parser } from '@json2csv/plainjs';
import Appointment from '../models/Appointment.js';
import AuditLog from '../models/AuditLog.js';
import Department from '../models/Department.js';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import { logAction, updateAction } from '../services/audit.service.js';
import { buildReport, reportCsvRows } from '../services/reports.service.js';

// Admin panel (US-09). Every route here runs after auth + requireRole('admin').
// Request bodies are checked in admin.routes.js; matchedData gives only the checked fields.

function notFound(res, what) {
  return res.status(404).json({ message: `${what} not found` });
}

function isDuplicate(err) {
  return err.code === 11000;
}

// ---------- Departments ----------

// GET /api/admin/departments   (inactive ones too, with how many doctors each has)
export async function listDepartments(req, res, next) {
  try {
    const departments = await Department.find().sort('name').lean();
    const counts = await Doctor.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }]);
    const countById = new Map(counts.map((c) => [String(c._id), c.count]));
    res.json(departments.map((d) => ({ ...d, doctorCount: countById.get(String(d._id)) || 0 })));
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/departments  { name, description }
export async function createDepartment(req, res, next) {
  try {
    const department = await Department.create(matchedData(req));
    await logAction(req.user, 'Created', 'Department', department._id, department.name);
    res.status(201).json(department);
  } catch (err) {
    if (isDuplicate(err)) return res.status(409).json({ message: 'A department with this name already exists' });
    next(err);
  }
}

// PUT /api/admin/departments/:id  { name?, description?, isActive? }
export async function updateDepartment(req, res, next) {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) return notFound(res, 'Department');

    const changes = matchedData(req, { locations: ['body'] });
    const action = updateAction(department.isActive, changes.isActive);
    department.set(changes);
    await department.save();

    await logAction(req.user, action, 'Department', department._id, department.name);
    res.json(department);
  } catch (err) {
    if (isDuplicate(err)) return res.status(409).json({ message: 'A department with this name already exists' });
    next(err);
  }
}

// ---------- Doctors ----------

function populateDoctor(query) {
  return query.populate('user', 'name email phone isActive').populate('department', 'name isActive');
}

// GET /api/admin/doctors   (inactive ones too)
export async function listDoctors(req, res, next) {
  try {
    const doctors = await populateDoctor(Doctor.find()).lean();
    doctors.sort((a, b) => a.user.name.localeCompare(b.user.name));
    res.json(doctors);
  } catch (err) {
    next(err);
  }
}

const PROFILE_FIELDS = ['department', 'specialty', 'qualification', 'experienceYears', 'fee', 'bio', 'photoUrl', 'isActive'];

function pick(data, fields) {
  return Object.fromEntries(fields.filter((f) => data[f] !== undefined).map((f) => [f, data[f]]));
}

// POST /api/admin/doctors  { name, email, phone, password, department, specialty, ... }
// Makes the login account (role doctor) and the doctor profile together.
// The doctor sets their own working hours on My schedule (US-07).
export async function createDoctor(req, res, next) {
  let user;
  try {
    const data = matchedData(req);
    if (!(await Department.exists({ _id: data.department }))) return res.status(400).json({ message: 'Choose a department' });
    if (await User.exists({ email: data.email })) return res.status(409).json({ message: 'Email already in use' });

    const passwordHash = await bcrypt.hash(data.password, 10);
    user = await User.create({ name: data.name, email: data.email, phone: data.phone, passwordHash, role: 'doctor' });
    const doctor = await Doctor.create({ user: user._id, ...pick(data, PROFILE_FIELDS) });

    await logAction(req.user, 'Created', 'Doctor', doctor._id, user.name);
    res.status(201).json(await populateDoctor(Doctor.findById(doctor._id)));
  } catch (err) {
    // the profile failed after the account was made: remove the account again
    if (user) await User.deleteOne({ _id: user._id }).catch(() => {});
    if (isDuplicate(err)) return res.status(409).json({ message: 'Email already in use' });
    next(err);
  }
}

// PUT /api/admin/doctors/:id  { name?, phone?, department?, specialty?, ..., isActive? }
// isActive false hides the doctor from patient search and booking (FR-19)
export async function updateDoctor(req, res, next) {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return notFound(res, 'Doctor');

    const data = matchedData(req, { locations: ['body'] });
    if (data.department && !(await Department.exists({ _id: data.department }))) {
      return res.status(400).json({ message: 'Choose a department' });
    }

    const action = updateAction(doctor.isActive, data.isActive);
    doctor.set(pick(data, PROFILE_FIELDS));
    await doctor.save();

    const user = await User.findById(doctor.user);
    if (data.name !== undefined) user.name = data.name;
    if (data.phone !== undefined) user.phone = data.phone;
    await user.save();

    await logAction(req.user, action, 'Doctor', doctor._id, user.name);
    res.json(await populateDoctor(Doctor.findById(doctor._id)));
  } catch (err) {
    next(err);
  }
}

// ---------- Users ----------

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/admin/users?role=&q=
export async function listUsers(req, res, next) {
  try {
    const { role, q } = matchedData(req, { locations: ['query'] });
    const filter = {};
    if (role) filter.role = role;
    if (q) {
      const text = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ name: text }, { email: text }, { phone: text }];
    }
    const users = await User.find(filter).sort('name').select('name email phone role isActive createdAt').limit(300).lean();
    res.json(users);
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/users  { name, email, phone, password, role }
// Doctor accounts are made on the Doctors tab, because they also need a profile.
export async function createUser(req, res, next) {
  try {
    const { password, ...data } = matchedData(req);
    if (await User.exists({ email: data.email })) return res.status(409).json({ message: 'Email already in use' });

    const user = await User.create({ ...data, passwordHash: await bcrypt.hash(password, 10) });
    await logAction(req.user, 'Created', 'User', user._id, `${user.name} (${user.role})`);
    res.status(201).json({ _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, isActive: user.isActive });
  } catch (err) {
    if (isDuplicate(err)) return res.status(409).json({ message: 'Email already in use' });
    next(err);
  }
}

// PUT /api/admin/users/:id  { name?, phone?, role?, isActive? }
// A deactivated user can no longer log in.
export async function updateUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return notFound(res, 'User');

    const data = matchedData(req, { locations: ['body'] });
    const isMe = user._id.equals(req.user._id);

    if (isMe && (data.isActive === false || (data.role && data.role !== 'admin'))) {
      return res.status(400).json({ message: 'You cannot deactivate your own account or remove your own admin role' });
    }
    if (data.role && (user.role === 'doctor') !== (data.role === 'doctor')) {
      return res.status(400).json({ message: 'Doctor accounts are managed on the Doctors tab' });
    }

    const action = updateAction(user.isActive, data.isActive);
    user.set(data);
    await user.save();

    await logAction(req.user, action, 'User', user._id, `${user.name} (${user.role})`);
    res.json({ _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, isActive: user.isActive });
  } catch (err) {
    next(err);
  }
}

// ---------- Audit log ----------

// GET /api/admin/audit-logs   (latest 50 changes)
export async function listAuditLogs(req, res, next) {
  try {
    const logs = await AuditLog.find().sort({ at: -1 }).limit(50).populate('user', 'name').lean();
    res.json(logs);
  } catch (err) {
    next(err);
  }
}

// ---------- Reports ----------

async function loadReport(from, to) {
  const appointments = await Appointment.find({ date: { $gte: from, $lte: to } })
    .select('doctor status')
    .populate({ path: 'doctor', select: 'user department', populate: [{ path: 'user', select: 'name' }, { path: 'department', select: 'name' }] })
    .lean();
  return { from, to, ...buildReport(appointments) };
}

// GET /api/admin/reports?from=YYYY-MM-DD&to=YYYY-MM-DD   (FR-20)
export async function getReport(req, res, next) {
  try {
    const { from, to } = matchedData(req, { locations: ['query'] });
    res.json(await loadReport(from, to));
  } catch (err) {
    next(err);
  }
}

// GET /api/admin/reports/export.csv?from=&to=   (FR-21)
export async function exportReport(req, res, next) {
  try {
    const { from, to } = matchedData(req, { locations: ['query'] });
    const report = await loadReport(from, to);
    const csv = new Parser().parse(reportCsvRows(report));

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="habs-report-${from}-to-${to}.csv"`);
    res.send(`﻿${csv}`); // the BOM makes Excel open it as UTF-8
  } catch (err) {
    next(err);
  }
}
