import mongoose from 'mongoose';

// One row for every change an admin makes (US-09)
const auditLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // who made the change
  action: { type: String, enum: ['Created', 'Updated', 'Deactivated', 'Activated'], required: true },
  entity: { type: String, enum: ['Department', 'Doctor', 'User'], required: true },
  entityId: { type: mongoose.Schema.Types.ObjectId, required: true },
  details: { type: String, default: '' }, // e.g. the department or person's name
  at: { type: Date, default: Date.now },
});

export default mongoose.model('AuditLog', auditLogSchema);
