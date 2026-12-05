// Unit tests for the booking rules (US-04). Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canChange, checkBookingRules, splitAppointments } from './booking.service.js';
import { makeReference } from '../utils/reference.js';

test('UT-10 a 4th upcoming appointment is refused', () => {
  assert.throws(
    () => checkBookingRules({ upcomingCount: 3, hasSameDoctorSameDay: false }),
    { status: 409, message: 'Limit of 3 upcoming appointments reached' },
  );
});

test('UT-10 a 3rd upcoming appointment is allowed', () => {
  assert.doesNotThrow(() => checkBookingRules({ upcomingCount: 2, hasSameDoctorSameDay: false }));
});

test('only 1 appointment with the same doctor on one day', () => {
  assert.throws(
    () => checkBookingRules({ upcomingCount: 0, hasSameDoctorSameDay: true }),
    { status: 409, message: 'You already have an appointment with this doctor on this day' },
  );
});

test('UT-11 reference number format', () => {
  assert.equal(makeReference('2026-12-04', 12), 'HABS-20261204-0012');
});

test('UT-15 splits appointments into upcoming (soonest first) and history (newest first)', () => {
  const now = new Date(2026, 11, 10, 9, 0); // 10 Dec 2026 09:00
  const list = [
    { reference: 'A', date: '2026-12-20', startTime: '09:00', status: 'Booked' },
    { reference: 'B', date: '2026-12-01', startTime: '10:00', status: 'Completed' },
    { reference: 'C', date: '2026-12-12', startTime: '11:00', status: 'Booked' },
    { reference: 'D', date: '2026-12-15', startTime: '08:00', status: 'Cancelled' },
  ];
  const { upcoming, history } = splitAppointments(list, now);
  assert.deepEqual(upcoming.map((a) => a.reference), ['C', 'A']);
  assert.deepEqual(history.map((a) => a.reference), ['D', 'B']);
});

test('UT-12 2-hour rule at the boundary', () => {
  const appointment = { date: '2026-12-10', startTime: '14:00', status: 'Booked' };
  assert.equal(canChange(appointment, new Date(2026, 11, 10, 11, 59)), true);
  assert.equal(canChange(appointment, new Date(2026, 11, 10, 12, 0)), false);
  assert.equal(canChange(appointment, new Date(2026, 11, 10, 12, 1)), false);
});

test('only Booked appointments can be changed', () => {
  const appointment = { date: '2026-12-10', startTime: '14:00', status: 'Cancelled' };
  assert.equal(canChange(appointment, new Date(2026, 11, 9, 9, 0)), false);
});
