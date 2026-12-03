import { Router } from 'express';
import { query } from 'express-validator';
import { searchDoctors, getDoctor, getDoctorSlots } from '../controllers/doctors.controller.js';
import { validate } from '../middleware/validate.js';
import { isBookableDate } from '../services/slots.service.js';
import { isValidDateString } from '../utils/dates.js';

const router = Router();

const searchRules = ['department', 'specialty', 'q'].map((field) =>
  query(field).optional().isString().withMessage(`${field} must be text`).trim().isLength({ max: 100 }),
);

const slotRules = [
  query('date')
    .custom((value) => typeof value === 'string' && isValidDateString(value))
    .withMessage('date must be a real date in the format YYYY-MM-DD')
    .bail()
    .custom((value) => isBookableDate(value))
    .withMessage('Please pick a date in the next 30 days'),
];

router.get('/', searchRules, validate, searchDoctors);
router.get('/:id/slots', slotRules, validate, getDoctorSlots);
router.get('/:id', getDoctor);

export default router;
