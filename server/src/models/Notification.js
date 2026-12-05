import mongoose from 'mongoose';

export const NOTIFICATION_TYPES = ['Confirmation', 'Reminder', 'Cancelled', 'Moved'];

// One row per email the system tried to send, so staff can check it (US-08)
const notificationSchema = new mongoose.Schema({
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
  to: { type: String, required: true }, // email address
  type: { type: String, enum: NOTIFICATION_TYPES, required: true },
  status: { type: String, enum: ['Sent', 'Failed'], required: true },
  error: { type: String, default: '' }, // why it failed
  sentAt: { type: Date, default: Date.now },
});

notificationSchema.index({ sentAt: -1 });

export default mongoose.model('Notification', notificationSchema);
