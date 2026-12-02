import mongoose from 'mongoose';

// Profile for a user with role "doctor". The name lives on the user.
const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    specialty: { type: String, required: true, trim: true },
    qualification: { type: String, default: '' },
    experienceYears: { type: Number, default: 0, min: 0 },
    fee: { type: Number, required: true, min: 0 },
    bio: { type: String, default: '' },
    photoUrl: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.model('Doctor', doctorSchema);
