import { Router } from 'express';
import { listNotifications } from '../controllers/notifications.controller.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', auth, requireRole('admin', 'receptionist'), listNotifications);

export default router;
