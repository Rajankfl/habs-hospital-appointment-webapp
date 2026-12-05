import cron from 'node-cron';
import { runReminders } from '../services/reminders.service.js';

async function run() {
  try {
    const { due, sent } = await runReminders();
    if (due > 0) console.log(`Reminder job: ${sent} of ${due} reminder(s) sent`);
  } catch (err) {
    console.error('Reminder job failed:', err.message);
  }
}

// Every hour on the hour (hospital time, TZ in .env), and once when the server starts
export function startReminderJob() {
  cron.schedule('0 * * * *', run);
  run();
}
