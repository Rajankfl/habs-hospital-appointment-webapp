import { Router } from 'express';
import { body } from 'express-validator';
import {
  bookAppointment,
  cancelAppointment,
  doctorToday,
  myAppointments,
  rescheduleAppointment,
  updateStatus,
} from '../controllers/appointments.controller.js';
import { auth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { isBookableDate } from '../services/slots.service.js';
import { isValidDateString } from '../utils/dates.js';

const router = Router();

const dateTimeRules = [
  body('date')
    .custom((value) => typeof value === 'string' && isValidDateString(value))
    .withMessage('date must be a real date in the format YYYY-MM-DD')
    .bail()
    .custom((value) => isBookableDate(value))
    .withMessage('Please pick a date in the next 30 days'),
  body('startTime')
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('startTime must be in the format HH:mm'),
];

const bookRules = [
  body('doctorId').isString().notEmpty().withMessage('Please choose a doctor'),
  ...dateTimeRules,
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
router.patch('/:id/cancel', auth, requireRole('patient'), cancelAppointment);
router.patch('/:id/reschedule', auth, requireRole('patient'), dateTimeRules, validate, rescheduleAppointment);

const statusRules = [body('status').isIn(['Completed', 'NoShow']).withMessage('Status must be Completed or NoShow')];

router.get('/doctor/today', auth, requireRole('doctor'), doctorToday);
router.patch('/:id/status', auth, requireRole('doctor'), statusRules, validate, updateStatus);

export default router;
