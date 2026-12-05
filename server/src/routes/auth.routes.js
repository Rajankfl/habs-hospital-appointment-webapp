import { Router } from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import { register, login, me } from '../controllers/auth.controller.js';
import { auth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { emailRule, passwordRule, phoneRule } from '../middleware/rules.js';

const router = Router();

// 10 login attempts per minute per IP
const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many login attempts, please wait a minute and try again' },
});

const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  phoneRule(),
  emailRule(),
  passwordRule(),
];

const loginRules = [
  emailRule(),
  body('password').notEmpty().withMessage('Password is required'),
];

router.post('/register', registerRules, validate, register);
router.post('/login', loginLimiter, loginRules, validate, login);
router.get('/me', auth, me);

export default router;
