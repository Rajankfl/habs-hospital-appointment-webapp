import nodemailer from 'nodemailer';

// Gmail SMTP settings come from .env. While SMTP_USER is still the example value
// the email is printed in the terminal instead, so the app works without a mail account.
function isMailSetUp() {
  return process.env.SMTP_USER && !process.env.SMTP_USER.startsWith('your.address');
}

let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

export async function sendMail({ to, subject, text }) {
  if (!isMailSetUp()) {
    console.log(`[email not sent - SMTP not set up]\nTo: ${to}\nSubject: ${subject}\n${text}\n`);
    return;
  }
  await getTransporter().sendMail({ from: process.env.MAIL_FROM, to, subject, text });
}
