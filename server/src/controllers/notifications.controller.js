import Notification, { NOTIFICATION_TYPES } from '../models/Notification.js';

// GET /api/notifications?type=&status=   (US-08, admin and receptionist)
// The latest 200 emails, newest first
export async function listNotifications(req, res, next) {
  try {
    const filter = {};
    if (NOTIFICATION_TYPES.includes(req.query.type)) filter.type = req.query.type;
    if (['Sent', 'Failed'].includes(req.query.status)) filter.status = req.query.status;

    const notifications = await Notification.find(filter)
      .sort({ sentAt: -1 })
      .limit(200)
      .populate('appointment', 'reference date startTime')
      .lean();
    res.json(notifications);
  } catch (err) {
    next(err);
  }
}
