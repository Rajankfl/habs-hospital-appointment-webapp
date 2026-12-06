import User from '../models/User.js';

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const PUBLIC_FIELDS = 'name phone email';

// GET /api/patients?q=   (US-10)
// Receptionist finds a patient by part of their name or phone number
export async function searchPatients(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.json([]);

    const text = new RegExp(escapeRegex(q), 'i');
    const patients = await User.find({ role: 'patient', isActive: true, $or: [{ name: text }, { phone: text }] })
      .select(PUBLIC_FIELDS)
      .sort('name')
      .limit(20)
      .lean();
    res.json(patients);
  } catch (err) {
    next(err);
  }
}

// POST /api/patients  { name, phone, email? }   (US-10)
// Basic record for a walk-in patient. No password, so they can't log in.
export async function createPatient(req, res, next) {
  try {
    const { name, phone, email } = req.body;

    if (email && (await User.exists({ email }))) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    const user = await User.create({ name, phone, email: email || undefined, role: 'patient' });
    res.status(201).json({ _id: user._id, name: user.name, phone: user.phone, email: user.email });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Email already in use' });
    next(err);
  }
}
