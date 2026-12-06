import { Router } from 'express';
import { body, query } from 'express-validator';
import { createPatient, searchPatients } from '../controllers/patients.controller.js';
import { auth, requireRole } from '../middleware/auth.js';
import { emailRule, phoneRule } from '../middleware/rules.js';
import { validate } from '../middleware/validate.js';

const router = Router();

// Front desk only (US-10)
router.use(auth, requireRole('receptionist'));

router.get('/', [query('q').optional().isString().trim().isLength({ max: 100 })], validate, searchPatients);

router.post('/', [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 80 }),
  phoneRule(),
  emailRule().optional({ values: 'falsy' }),
], validate, createPatient);

export default router;
