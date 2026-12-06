import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const MAX_FAILED_LOGINS = 5;
const LOCK_MINUTES = 15;

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '60m',
  });
}

// POST /api/auth/register  (new accounts are always patients)
export async function register(req, res, next) {
  try {
    const { name, phone, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already in use' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, phone, email, passwordHash, role: 'patient' });

    res.status(201).json({ token: signToken(user), user: user.toPublic() });
  } catch (err) {
    // two sign-ups with the same email at the same moment
    if (err.code === 11000) return res.status(409).json({ message: 'Email already in use' });
    next(err);
  }
}

// POST /api/auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    // walk-in patients added at the front desk have no password and can't log in
    if (!user || !user.passwordHash) return res.status(401).json({ message: 'Wrong email or password' });

    if (user.lockUntil && user.lockUntil > new Date()) {
      const minutesLeft = Math.ceil((user.lockUntil - new Date()) / 60000);
      return res.status(423).json({
        message: `Account locked after too many wrong passwords. Try again in ${minutesLeft} minute(s).`,
      });
    }

    if (!user.isActive) return res.status(403).json({ message: 'This account has been deactivated' });

    const passwordOk = await bcrypt.compare(password, user.passwordHash);
    if (!passwordOk) {
      user.failedLogins += 1;
      if (user.failedLogins >= MAX_FAILED_LOGINS) {
        user.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
        user.failedLogins = 0;
        await user.save();
        return res.status(423).json({
          message: `Account locked for ${LOCK_MINUTES} minutes after ${MAX_FAILED_LOGINS} wrong passwords.`,
        });
      }
      await user.save();
      return res.status(401).json({ message: 'Wrong email or password' });
    }

    user.failedLogins = 0;
    user.lockUntil = null;
    await user.save();

    res.json({ token: signToken(user), user: user.toPublic() });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
export function me(req, res) {
  res.json({ user: req.user.toPublic() });
}
