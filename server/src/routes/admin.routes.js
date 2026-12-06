import { Router } from 'express';
import { body, param, query } from 'express-validator';
import {
  listDepartments, createDepartment, updateDepartment,
  listDoctors, createDoctor, updateDoctor,
  listUsers, createUser, updateUser,
  listAuditLogs, getReport, exportReport,
} from '../controllers/admin.controller.js';
import { auth, requireRole } from '../middleware/auth.js';
import { emailRule, passwordRule, phoneRule } from '../middleware/rules.js';
import { validate } from '../middleware/validate.js';
import { isValidDateString } from '../utils/dates.js';

const router = Router();

// Everything under /api/admin is for admins only (403 for anyone else)
router.use(auth, requireRole('admin'));

const idRule = param('id').isMongoId().withMessage('Invalid id');
const activeRule = body('isActive').optional().isBoolean({ strict: true }).withMessage('isActive must be true or false');

// ---------- Departments ----------
const departmentRules = (optional) => [
  optional
    ? body('name').optional().trim().notEmpty().withMessage('Name is required').isLength({ max: 60 })
    : body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 60 }),
  body('description').optional().trim().isLength({ max: 300 }).withMessage('Description is too long'),
];

router.get('/departments', listDepartments);
router.post('/departments', departmentRules(false), validate, createDepartment);
router.put('/departments/:id', idRule, departmentRules(true), activeRule, validate, updateDepartment);

// ---------- Doctors ----------
// optional = true for edits, where only the sent fields change
const doctorProfileRules = (optional) => {
  const maybe = (rule) => (optional ? rule.optional() : rule);
  return [
    maybe(body('department')).isMongoId().withMessage('Choose a department'),
    maybe(body('specialty')).trim().notEmpty().withMessage('Specialty is required').isLength({ max: 80 }),
    body('qualification').optional().trim().isLength({ max: 120 }),
    body('experienceYears').optional().isInt({ min: 0, max: 60 }).withMessage('Experience must be 0 to 60 years').toInt(),
    maybe(body('fee')).isInt({ min: 0, max: 100000 }).withMessage('Fee must be a number from 0').toInt(),
    body('bio').optional().trim().isLength({ max: 600 }).withMessage('Bio is too long'),
    body('photoUrl').optional({ values: 'falsy' }).trim().isURL().withMessage('Photo must be a web address'),
  ];
};

const nameRule = (optional) =>
  (optional ? body('name').optional() : body('name')).trim().notEmpty().withMessage('Name is required').isLength({ max: 80 });

router.get('/doctors', listDoctors);
router.post('/doctors', [nameRule(false), emailRule(), phoneRule(), passwordRule(), ...doctorProfileRules(false)], validate, createDoctor);
router.put('/doctors/:id', [idRule, nameRule(true), phoneRule().optional(), ...doctorProfileRules(true), activeRule], validate, updateDoctor);

// ---------- Users ----------
const STAFF_ROLES = ['patient', 'receptionist', 'admin'];

router.get('/users', [
  query('role').optional({ values: 'falsy' }).isIn(['patient', 'doctor', 'receptionist', 'admin']).withMessage('Unknown role'),
  query('q').optional().isString().trim().isLength({ max: 100 }),
], validate, listUsers);
router.post('/users', [
  nameRule(false), emailRule(), phoneRule(), passwordRule(),
  body('role').isIn(STAFF_ROLES).withMessage('Role must be patient, receptionist or admin'),
], validate, createUser);
router.put('/users/:id', [
  idRule, nameRule(true), phoneRule().optional(),
  body('role').optional().isIn(STAFF_ROLES).withMessage('Role must be patient, receptionist or admin'),
  activeRule,
], validate, updateUser);

// ---------- Audit log ----------
router.get('/audit-logs', listAuditLogs);

// ---------- Reports ----------
const MAX_REPORT_DAYS = 366;
const dateRule = (field) =>
  query(field)
    .custom((value) => typeof value === 'string' && isValidDateString(value))
    .withMessage(`${field} must be a date in the format YYYY-MM-DD`);

const rangeRules = [
  dateRule('from'),
  dateRule('to'),
  query('to').custom((to, { req }) => to >= req.query.from).withMessage('The end date must be on or after the start date'),
  query('to')
    .custom((to, { req }) => (new Date(to) - new Date(req.query.from)) / 86400000 < MAX_REPORT_DAYS)
    .withMessage('Please choose a range of one year or less'),
];

router.get('/reports', rangeRules, validate, getReport);
router.get('/reports/export.csv', rangeRules, validate, exportReport);

export default router;
