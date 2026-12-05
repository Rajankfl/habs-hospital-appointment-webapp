// Unit tests for the reminder rule (US-08). Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isDueForReminder } from './reminders.service.js';

const now = new Date(2026, 11, 10, 9, 0); // Thu 10 Dec 2026 09:00
const booking = (date, startTime, extra = {}) => ({ date, startTime, status: 'Booked', reminderSent: false, ...extra });

test('UT-13 reminder is due within 24 hours, not before', () => {
  assert.equal(isDueForReminder(booking('2026-12-11', '08:00'), now), true); // +23 h
  assert.equal(isDueForReminder(booking('2026-12-11', '09:00'), now), true); // +24 h
  assert.equal(isDueForReminder(booking('2026-12-11', '11:00'), now), false); // +26 h
});

test('no reminder twice, for cancelled visits or for visits that have started', () => {
  assert.equal(isDueForReminder(booking('2026-12-11', '08:00', { reminderSent: true }), now), false);
  assert.equal(isDueForReminder(booking('2026-12-11', '08:00', { status: 'Cancelled' }), now), false);
  assert.equal(isDueForReminder(booking('2026-12-10', '09:00'), now), false);
});
