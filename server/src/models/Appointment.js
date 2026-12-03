import mongoose from 'mongoose';

export const APPOINTMENT_STATUSES = ['Booked', 'CheckedIn', 'Completed', 'Cancelled', 'NoShow'];

// Every status except Cancelled keeps the slot taken
export const ACTIVE_STATUSES = ['Booked', 'CheckedIn', 'Completed', 'NoShow'];

const appointmentSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true }, // HABS-YYYYMMDD-NNNN
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // hospital local date
    startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ }, // hospital local time
    reason: { type: String, default: '', trim: true },
    status: { type: String, enum: APPOINTMENT_STATUSES, default: 'Booked' },
    bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reminderSent: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Stops double booking: only one active appointment per doctor, date and time.
// Cancelled appointments are left out, so a cancelled slot can be booked again.
appointmentSchema.index(
  { doctor: 1, date: 1, startTime: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ACTIVE_STATUSES } } },
);

export default mongoose.model('Appointment', appointmentSchema);
