import mongoose from 'mongoose';

export const ROLES = ['patient', 'doctor', 'receptionist', 'admin'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // email and password can be empty for a walk-in patient added at the front desk (US-10).
    // Such a patient can't log in, but the receptionist can book for them.
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String },
    role: { type: String, enum: ROLES, default: 'patient' },
    isActive: { type: Boolean, default: true },
    failedLogins: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
  },
  { timestamps: true },
);

// Email must be unique, but only when there is one (walk-in patients may have none)
userSchema.index({ email: 1 }, { unique: true, partialFilterExpression: { email: { $type: 'string' } } });

// Only the fields that are safe to send to the browser
userSchema.methods.toPublic = function () {
  return { id: this._id, name: this.name, email: this.email, phone: this.phone, role: this.role };
};

export default mongoose.model('User', userSchema);
