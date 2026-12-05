// Unit tests for the admin report numbers (US-09). Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReport, noShowRate, reportCsvRows } from './reports.service.js';

test('UT-17 no-show rate: 20 completed and 5 no-shows is 20%', () => {
  assert.equal(noShowRate(20, 5), 20);
});

test('no-show rate is 0 when nobody was due yet', () => {
  assert.equal(noShowRate(0, 0), 0);
});

const cardiology = { name: 'Cardiology' };
const anita = { _id: 'a1', user: { name: 'Dr. Anita Sharma' }, department: cardiology };
const bikash = { _id: 'b1', user: { name: 'Dr. Bikash Thapa' }, department: cardiology };
const hari = { _id: 'h1', user: { name: 'Dr. Hari Poudel' }, department: { name: 'General Medicine' } };

const appointments = [
  { doctor: anita, status: 'Completed' },
  { doctor: anita, status: 'Completed' },
  { doctor: anita, status: 'Completed' },
  { doctor: anita, status: 'NoShow' },
  { doctor: bikash, status: 'Cancelled' },
  { doctor: hari, status: 'Booked' },
];

test('report counts per department and per doctor', () => {
  const report = buildReport(appointments);

  assert.equal(report.totals.total, 6);
  assert.equal(report.totals.noShowRate, 25);

  assert.deepEqual(report.byDepartment.map((d) => [d.department, d.total]), [['Cardiology', 5], ['General Medicine', 1]]);

  const first = report.byDoctor[0];
  assert.equal(first.doctor, 'Dr. Anita Sharma');
  assert.equal(first.Completed, 3);
  assert.equal(first.NoShow, 1);
  assert.equal(first.noShowRate, 25);
});

test('CSV rows have one row per doctor plus a total row', () => {
  const rows = reportCsvRows(buildReport(appointments));
  assert.equal(rows.length, 4);
  assert.equal(rows.at(-1).Doctor, 'All doctors');
  assert.equal(rows.at(-1).Total, 6);
});
