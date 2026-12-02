import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Checks the "Authorization: Bearer <token>" header and puts the user on req.user
export async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Please log in' });

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: 'Session expired, please log in again' });
    }

    const user = await User.findById(payload.id);
    if (!user || !user.isActive) return res.status(401).json({ message: 'Please log in' });

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

// Use after auth: requireRole('admin') or requireRole('patient', 'receptionist')
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You are not allowed to do this' });
    }
    next();
  };
}
