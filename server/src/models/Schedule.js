import mongoose from 'mongoose';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/; // HH:mm
const DATE = /^\d{4}-\d{2}-\d{2}$/; // YYYY-MM-DD

// A doctor's weekly working hours. Free slots are calculated from this, never stored.
const scheduleSchema = new mongoose.Schema(
  {
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true, unique: true },
    workingDays: [{ type: Number, min: 0, max: 6 }], // 0 = Sunday ... 6 = Saturday
    startTime: { type: String, required: true, match: TIME },
    endTime: { type: String, required: true, match: TIME },
    slotMinutes: { type: Number, enum: [15, 20, 30], default: 20 },
    leaveDates: [{ type: String, match: DATE }],
  },
  { timestamps: true },
);

export default mongoose.model('Schedule', scheduleSchema);
