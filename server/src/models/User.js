import mongoose from 'mongoose';

export const ROLES = ['patient', 'doctor', 'receptionist', 'admin'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ROLES, default: 'patient' },
    isActive: { type: Boolean, default: true },
    failedLogins: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
  },
  { timestamps: true },
);

// Only the fields that are safe to send to the browser
userSchema.methods.toPublic = function () {
  return { id: this._id, name: this.name, email: this.email, phone: this.phone, role: this.role };
};

export default mongoose.model('User', userSchema);
