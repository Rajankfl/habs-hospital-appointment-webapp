import { Router } from 'express';
import { body } from 'express-validator';
import { getMySchedule, updateMySchedule } from '../controllers/schedule.controller.js';
import { auth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { checkScheduleTimes } from '../services/schedule.service.js';
import { isValidDateString } from '../utils/dates.js';

const router = Router();

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const scheduleRules = [
  body('workingDays').isArray({ min: 1 }).withMessage('Pick at least one working day'),
  body('workingDays.*').isInt({ min: 0, max: 6 }).withMessage('Working days must be 0 (Sunday) to 6 (Saturday)').toInt(),
  body('startTime').matches(TIME).withMessage('Start time must be in the format HH:mm'),
  body('endTime').matches(TIME).withMessage('End time must be in the format HH:mm'),
  body('slotMinutes').isIn([15, 20, 30]).withMessage('Slot length must be 15, 20 or 30 minutes').toInt(),
  body('endTime').custom((endTime, { req }) => {
    const error = checkScheduleTimes({ startTime: req.body.startTime, endTime, slotMinutes: Number(req.body.slotMinutes) });
    if (error) throw new Error(error);
    return true;
  }),
  body('leaveDates').optional().isArray().withMessage('Leave dates must be a list'),
  body('leaveDates.*')
    .custom((value) => typeof value === 'string' && isValidDateString(value))
    .withMessage('Leave dates must be real dates in the format YYYY-MM-DD'),
];

router.get('/me', auth, requireRole('doctor'), getMySchedule);
router.put('/me', auth, requireRole('doctor'), scheduleRules, validate, updateMySchedule);

export default router;
