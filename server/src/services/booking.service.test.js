// Unit tests for the booking rules (US-04). Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkBookingRules } from './booking.service.js';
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
