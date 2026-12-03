// Unit tests for the slot calculation (US-03). Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateSlots, getFreeSlots, getSlotStatuses, isBookableDate } from './slots.service.js';

// Thursday 10 Dec 2026 (day 4)
const DATE = '2026-12-10';
const schedule = { workingDays: [1, 2, 3, 4, 5], startTime: '09:00', endTime: '10:00', slotMinutes: 20, leaveDates: [] };

test('UT-07 builds slots from the schedule', () => {
  assert.deepEqual(generateSlots(schedule), ['09:00', '09:20', '09:40']);
});

test('UT-07 a slot that would run past the end time is left out', () => {
  assert.deepEqual(generateSlots({ ...schedule, endTime: '09:50' }), ['09:00', '09:20']);
});

test('UT-08 booked and past slots are removed', () => {
  const now = new Date(2026, 11, 10, 9, 10); // 09:10 on the same day
  assert.deepEqual(getFreeSlots(schedule, DATE, ['09:20'], now), ['09:40']);
});

test('UT-08 booked and past slots are kept with a status so they can be greyed out', () => {
  const now = new Date(2026, 11, 10, 9, 10);
  assert.deepEqual(getSlotStatuses(schedule, DATE, ['09:20'], now), [
    { time: '09:00', status: 'past' },
    { time: '09:20', status: 'booked' },
    { time: '09:40', status: 'free' },
  ]);
});

test('UT-09 leave day returns no slots', () => {
  const now = new Date(2026, 11, 1, 8, 0);
  assert.deepEqual(getFreeSlots({ ...schedule, leaveDates: [DATE] }, DATE, [], now), []);
});

test('a day the doctor does not work returns no slots', () => {
  const now = new Date(2026, 11, 1, 8, 0);
  assert.deepEqual(getFreeSlots(schedule, '2026-12-12', [], now), []); // Saturday
});

test('only today and the next 29 days can be picked', () => {
  const now = new Date(2026, 11, 3, 12, 0);
  assert.equal(isBookableDate('2026-12-02', now), false);
  assert.equal(isBookableDate('2026-12-03', now), true);
  assert.equal(isBookableDate('2027-01-01', now), true);
  assert.equal(isBookableDate('2027-01-02', now), false);
});
