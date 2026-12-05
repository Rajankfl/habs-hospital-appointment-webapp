import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { startReminderJob } from './jobs/reminders.job.js';

const PORT = process.env.PORT || 5001;

await connectDB();
startReminderJob();
app.listen(PORT, () => console.log(`HABS API running on port ${PORT}`));
