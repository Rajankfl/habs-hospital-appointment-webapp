// Demo data: departments and doctors (US-02), doctor schedules, patients and a few bookings (US-03),
// admin and receptionist accounts (US-08), past visits for the admin reports (US-09).
// Run with: npm run seed   (safe to run more than once - it updates, never deletes)
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import Department from './models/Department.js';
import Doctor from './models/Doctor.js';
import User from './models/User.js';
import Schedule from './models/Schedule.js';
import Appointment from './models/Appointment.js';
import { addDays, dayOfWeek, todayString } from './utils/dates.js';

const DOCTOR_PASSWORD = 'Doctor123';
const PATIENT_PASSWORD = 'Patient123';
const STAFF_PASSWORD = 'Staff1234';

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

// Working hours per doctor (by email). Days: 0 = Sunday ... 6 = Saturday.
// Saturday is the weekly holiday, so most doctors work Sunday to Friday.
const SUN_TO_FRI = [0, 1, 2, 3, 4, 5];
const schedules = {
  'anita.sharma@example.com': { workingDays: SUN_TO_FRI, startTime: '09:00', endTime: '13:00', slotMinutes: 20 },
  'bikash.thapa@example.com': { workingDays: [0, 2, 4], startTime: '14:00', endTime: '17:00', slotMinutes: 30 },
  'sunita.gurung@example.com': { workingDays: SUN_TO_FRI, startTime: '10:00', endTime: '16:00', slotMinutes: 15 },
  'ramesh.adhikari@example.com': { workingDays: [1, 3, 5], startTime: '09:00', endTime: '12:00', slotMinutes: 20 },
  'prakash.karki@example.com': { workingDays: [0, 1, 2, 3, 4], startTime: '11:00', endTime: '15:00', slotMinutes: 30 },
  'meena.rai@example.com': { workingDays: SUN_TO_FRI, startTime: '15:00', endTime: '19:00', slotMinutes: 20 },
  'hari.poudel@example.com': { workingDays: SUN_TO_FRI, startTime: '08:00', endTime: '12:00', slotMinutes: 15 },
  'sita.basnet@example.com': { workingDays: [0, 1, 2, 3, 4, 5, 6], startTime: '13:00', endTime: '17:00', slotMinutes: 20 },
  'kiran.shrestha@example.com': { workingDays: SUN_TO_FRI, startTime: '09:00', endTime: '12:00', slotMinutes: 30 },
};

const patients = [
  { name: 'Ram Bahadur', email: 'ram.patient@example.com', phone: '9811111111' },
  { name: 'Gita Thapa', email: 'gita.patient@example.com', phone: '9822222222' },
];

// Hospital staff: they can see the email log (US-08); their own pages come in later stories
const staff = [
  { name: 'Admin User', email: 'admin@example.com', phone: '9800000010', role: 'admin' },
  { name: 'Front Desk', email: 'reception@example.com', phone: '9800000011', role: 'receptionist' },
];

// First working day after today, so the demo bookings are always in the future
function nextWorkingDay(workingDays) {
  let date = addDays(todayString(), 1);
  while (!workingDays.includes(dayOfWeek(date))) date = addDays(date, 1);
  return date;
}

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set in server/.env');
  await mongoose.connect(process.env.MONGODB_URI);

  const deptIds = {};
  for (const d of departments) {
    const dept = await Department.findOneAndUpdate({ name: d.name }, { ...d, isActive: true }, { upsert: true, returnDocument: 'after' });
    deptIds[d.name] = dept._id;
  }

  const passwordHash = await bcrypt.hash(DOCTOR_PASSWORD, 10);
  const doctorIds = {};
  for (const d of doctors) {
    const user = await User.findOneAndUpdate(
      { email: d.email },
      { name: d.name, email: d.email, phone: '9800000000', role: 'doctor', isActive: true, $setOnInsert: { passwordHash } },
      { upsert: true, returnDocument: 'after' },
    );
    const doctor = await Doctor.findOneAndUpdate(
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
    doctorIds[d.email] = doctor._id;
  }

  // Schedules. Dr. Anita Sharma is on leave 3 days from today, to show a leave day.
  for (const [email, hours] of Object.entries(schedules)) {
    const leaveDates = email === 'anita.sharma@example.com' ? [addDays(todayString(), 3)] : [];
    await Schedule.findOneAndUpdate(
      { doctor: doctorIds[email] },
      { doctor: doctorIds[email], ...hours, leaveDates },
      { upsert: true, returnDocument: 'after' },
    );
  }

  const patientHash = await bcrypt.hash(PATIENT_PASSWORD, 10);
  const patientIds = [];
  for (const p of patients) {
    const user = await User.findOneAndUpdate(
      { email: p.email },
      { ...p, role: 'patient', isActive: true, $setOnInsert: { passwordHash: patientHash } },
      { upsert: true, returnDocument: 'after' },
    );
    patientIds.push(user._id);
  }

  const staffHash = await bcrypt.hash(STAFF_PASSWORD, 10);
  for (const st of staff) {
    await User.findOneAndUpdate(
      { email: st.email },
      { ...st, isActive: true, $setOnInsert: { passwordHash: staffHash } },
      { upsert: true },
    );
  }

  // Two bookings with Dr. Anita Sharma on her next working day, so booked slots show greyed out
  await Appointment.init(); // makes sure the "no double booking" index exists
  const anita = doctorIds['anita.sharma@example.com'];
  const bookingDate = nextWorkingDay(schedules['anita.sharma@example.com'].workingDays);
  const demoBookings = [
    { patient: patientIds[0], startTime: '09:20', reason: 'Chest pain check-up' },
    { patient: patientIds[1], startTime: '10:00', reason: 'Blood pressure follow-up' },
  ];
  for (const [i, b] of demoBookings.entries()) {
    const reference = `HABS-${bookingDate.replaceAll('-', '')}-${String(9001 + i)}`;
    await Appointment.findOneAndUpdate(
      { doctor: anita, date: bookingDate, startTime: b.startTime, status: 'Booked' },
      { ...b, reference, doctor: anita, date: bookingDate, status: 'Booked', bookedBy: b.patient },
      { upsert: true, returnDocument: 'after' },
    );
  }

  // Past visits over the last 7 days so the admin reports have numbers to show (US-09).
  // The pattern is fixed, so running the seed again gives the same data.
  // They belong to four extra patients, so Ram's and Gita's own history stays short for testing.
  const pastPatients = [
    { name: 'Bimala Gurung', email: 'bimala.past@example.com', phone: '9811100001' },
    { name: 'Kopila Rai', email: 'kopila.past@example.com', phone: '9811100002' },
    { name: 'Nabin Karki', email: 'nabin.past@example.com', phone: '9811100003' },
    { name: 'Sarita Magar', email: 'sarita.past@example.com', phone: '9811100004' },
  ];
  const pastPatientIds = [];
  for (const p of pastPatients) {
    const user = await User.findOneAndUpdate(
      { email: p.email },
      { ...p, role: 'patient', isActive: true, $setOnInsert: { passwordHash: patientHash } },
      { upsert: true, returnDocument: 'after' },
    );
    pastPatientIds.push(user._id);
  }
  const PAST_STATUSES = ['Completed', 'Completed', 'NoShow', 'Completed', 'Cancelled', 'Completed', 'Completed', 'NoShow', 'Completed'];
  const activeDoctors = doctors.filter((d) => d.isActive !== false);
  let pastCount = 0;
  for (let day = 1; day <= 7; day++) {
    const date = addDays(todayString(), -day);
    for (const [d, doc] of activeDoctors.entries()) {
      const visits = (d + day) % 3 + 1; // 1 to 3 visits per doctor per day
      for (let v = 0; v < visits; v++) {
        const n = pastCount++;
        const reference = `HABS-${date.replaceAll('-', '')}-${String(8001 + d * 10 + v)}`;
        await Appointment.findOneAndUpdate(
          { reference },
          {
            reference,
            patient: pastPatientIds[n % pastPatientIds.length],
            doctor: doctorIds[doc.email],
            date,
            startTime: `15:${String(v * 20).padStart(2, '0')}`,
            reason: 'Past visit (demo data)',
            status: PAST_STATUSES[n % PAST_STATUSES.length],
            bookedBy: pastPatientIds[n % pastPatientIds.length],
            reminderSent: true,
          },
          { upsert: true },
        );
      }
    }
  }

  console.log(`Seeded ${departments.length} departments and ${doctors.length} doctors (1 inactive) with schedules.`);
  console.log(`Seeded ${patients.length} patients and ${demoBookings.length} bookings with Dr. Anita Sharma on ${bookingDate}.`);
  console.log(`Seeded ${pastCount} past visits over the last 7 days for the reports (${pastPatients.length} extra patients).`);
  console.log(`Seeded ${staff.length} staff accounts (admin@example.com, reception@example.com).`);
  console.log(`Passwords - doctors: ${DOCTOR_PASSWORD}, patients: ${PATIENT_PASSWORD}, staff: ${STAFF_PASSWORD}`);
}

seed()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
