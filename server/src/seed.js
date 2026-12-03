// Demo data for US-02: departments and doctors.
// Run with: npm run seed   (safe to run more than once - it updates, never deletes)
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import Department from './models/Department.js';
import Doctor from './models/Doctor.js';
import User from './models/User.js';

const DOCTOR_PASSWORD = 'Doctor123';

const departments = [
  { name: 'Cardiology', description: 'Heart and blood vessel care' },
  { name: 'Pediatrics', description: 'Care for babies, children and teenagers' },
  { name: 'Orthopedics', description: 'Bones, joints and sports injuries' },
  { name: 'General Medicine', description: 'Everyday illnesses and check-ups' },
];

const doctors = [
  { name: 'Dr. Anita Sharma', email: 'anita.sharma@example.com', department: 'Cardiology', specialty: 'Cardiologist',
    qualification: 'MBBS, MD (Cardiology)', experienceYears: 12, fee: 1500,
    bio: 'Treats high blood pressure, chest pain and heart rhythm problems.' },
  { name: 'Dr. Bikash Thapa', email: 'bikash.thapa@example.com', department: 'Cardiology', specialty: 'Interventional Cardiologist',
    qualification: 'MBBS, DM (Cardiology)', experienceYears: 8, fee: 1800,
    bio: 'Focuses on heart artery disease and follow-up after heart procedures.' },
  { name: 'Dr. Sunita Gurung', email: 'sunita.gurung@example.com', department: 'Pediatrics', specialty: 'Pediatrician',
    qualification: 'MBBS, MD (Pediatrics)', experienceYears: 10, fee: 1000,
    bio: 'Child check-ups, vaccinations and common childhood illnesses.' },
  { name: 'Dr. Ramesh Adhikari', email: 'ramesh.adhikari@example.com', department: 'Pediatrics', specialty: 'Neonatologist',
    qualification: 'MBBS, MD, Fellowship in Neonatology', experienceYears: 6, fee: 1200,
    bio: 'Care for newborn babies, including premature babies.' },
  { name: 'Dr. Prakash Karki', email: 'prakash.karki@example.com', department: 'Orthopedics', specialty: 'Orthopedic Surgeon',
    qualification: 'MBBS, MS (Orthopedics)', experienceYears: 15, fee: 1500,
    bio: 'Fractures, joint pain and knee and hip problems.' },
  { name: 'Dr. Meena Rai', email: 'meena.rai@example.com', department: 'Orthopedics', specialty: 'Sports Medicine',
    qualification: 'MBBS, MS (Orthopedics)', experienceYears: 7, fee: 1300,
    bio: 'Sports injuries, ligament problems and recovery plans.' },
  { name: 'Dr. Hari Poudel', email: 'hari.poudel@example.com', department: 'General Medicine', specialty: 'General Physician',
    qualification: 'MBBS, MD (Internal Medicine)', experienceYears: 20, fee: 800,
    bio: 'Fever, infections, diabetes and general health check-ups.' },
  { name: 'Dr. Sita Basnet', email: 'sita.basnet@example.com', department: 'General Medicine', specialty: 'Family Medicine',
    qualification: 'MBBS, MD (General Practice)', experienceYears: 5, fee: 700,
    bio: 'Care for the whole family, from long-term illnesses to minor problems.' },
  // Inactive doctor - must NOT show up in search (test case IT-04)
  { name: 'Dr. Kiran Shrestha', email: 'kiran.shrestha@example.com', department: 'Cardiology', specialty: 'Cardiologist',
    qualification: 'MBBS, MD (Cardiology)', experienceYears: 9, fee: 1400,
    bio: 'Currently not taking appointments.', isActive: false },
];

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set in server/.env');
  await mongoose.connect(process.env.MONGODB_URI);

  const deptIds = {};
  for (const d of departments) {
    const dept = await Department.findOneAndUpdate({ name: d.name }, { ...d, isActive: true }, { upsert: true, returnDocument: 'after' });
    deptIds[d.name] = dept._id;
  }

  const passwordHash = await bcrypt.hash(DOCTOR_PASSWORD, 10);
  for (const d of doctors) {
    const user = await User.findOneAndUpdate(
      { email: d.email },
      { name: d.name, email: d.email, phone: '9800000000', role: 'doctor', isActive: true, $setOnInsert: { passwordHash } },
      { upsert: true, returnDocument: 'after' },
    );
    await Doctor.findOneAndUpdate(
      { user: user._id },
      {
        user: user._id,
        department: deptIds[d.department],
        specialty: d.specialty,
        qualification: d.qualification,
        experienceYears: d.experienceYears,
        fee: d.fee,
        bio: d.bio,
        isActive: d.isActive ?? true,
      },
      { upsert: true, returnDocument: 'after' },
    );
  }

  console.log(`Seeded ${departments.length} departments and ${doctors.length} doctors (1 inactive).`);
  console.log(`Doctor logins use the password: ${DOCTOR_PASSWORD}`);
}

seed()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
