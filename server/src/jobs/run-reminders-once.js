// Runs the reminder job one time and exits: npm run reminders (for testing, ST-04)
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { runReminders } from '../services/reminders.service.js';

await connectDB();
const { due, sent } = await runReminders();
console.log(`${sent} of ${due} reminder(s) sent`);
await mongoose.disconnect();
