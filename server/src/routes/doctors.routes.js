import { Router } from 'express';
import { query } from 'express-validator';
import { searchDoctors, getDoctor } from '../controllers/doctors.controller.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const searchRules = ['department', 'specialty', 'q'].map((field) =>
  query(field).optional().isString().withMessage(`${field} must be text`).trim().isLength({ max: 100 }),
);

router.get('/', searchRules, validate, searchDoctors);
router.get('/:id', getDoctor);

export default router;
