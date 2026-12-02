import { Router } from 'express';
import { listDepartments } from '../controllers/doctors.controller.js';

const router = Router();

router.get('/', listDepartments);

export default router;
