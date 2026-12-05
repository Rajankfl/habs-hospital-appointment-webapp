import { Router } from 'express';
import { body } from 'express-validator';
import { bookAppointment, myAppointments } from '../controllers/appointments.controller.js';
import { auth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { isBookableDate } from '../services/slots.service.js';
import { isValidDateString } from '../utils/dates.js';

const router = Router();

const bookRules = [
  body('doctorId').isString().notEmpty().withMessage('Please choose a doctor'),
  body('date')
    .custom((value) => typeof value === 'string' && isValidDateString(value))
    .withMessage('date must be a real date in the format YYYY-MM-DD')
    .bail()
    .custom((value) => isBookableDate(value))
    .withMessage('Please pick a date in the next 30 days'),
  body('startTime')
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('startTime must be in the format HH:mm'),
  body('reason')
    .isString()
    .withMessage('Please enter a reason for the visit')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Please enter a reason for the visit')
    .isLength({ max: 500 })
    .withMessage('Reason can be at most 500 characters'),
];

router.get('/me', auth, requireRole('patient'), myAppointments);
router.post('/', auth, requireRole('patient'), bookRules, validate, bookAppointment);

export default router;
