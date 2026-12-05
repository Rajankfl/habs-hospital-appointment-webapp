// Unit tests for the doctor schedule rules (US-07). Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkScheduleTimes, fitsSchedule } from './schedule.service.js';

test('UT-16 schedule rejects end time before start time', () => {
  assert.equal(checkScheduleTimes({ startTime: '13:00', endTime: '09:00', slotMinutes: 20 }), 'End must be after start');
  assert.equal(checkScheduleTimes({ startTime: '09:00', endTime: '09:00', slotMinutes: 20 }), 'End must be after start');
});

test('hours shorter than one slot are rejected, normal hours pass', () => {
  assert.equal(checkScheduleTimes({ startTime: '09:00', endTime: '09:15', slotMinutes: 30 }), 'Working hours are shorter than one slot');
  assert.equal(checkScheduleTimes({ startTime: '09:00', endTime: '13:00', slotMinutes: 20 }), null);
});

// Thursday 10 Dec 2026 (day 4)
const schedule = { workingDays: [1, 2, 3, 4, 5], startTime: '09:00', endTime: '12:00', slotMinutes: 30, leaveDates: ['2026-12-11'] };

test('a booking clashes when it is outside the hours, off a slot, on a day off or on leave', () => {
  assert.equal(fitsSchedule(schedule, '2026-12-10', '09:30'), true);
  assert.equal(fitsSchedule(schedule, '2026-12-10', '12:00'), false); // after hours
  assert.equal(fitsSchedule(schedule, '2026-12-10', '09:20'), false); // not a 30 min slot
  assert.equal(fitsSchedule(schedule, '2026-12-13', '09:30'), false); // Sunday, day off
  assert.equal(fitsSchedule(schedule, '2026-12-11', '09:30'), false); // leave day
});
