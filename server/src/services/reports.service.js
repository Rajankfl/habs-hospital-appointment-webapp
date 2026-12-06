// Report numbers for the admin panel (US-09)

// UT-17: no-shows out of the visits that should have happened (completed + no-show), in %
// 20 completed and 5 no-shows -> 20
export function noShowRate(completed, noShow) {
  const due = completed + noShow;
  if (due === 0) return 0;
  return Math.round((noShow / due) * 1000) / 10; // one decimal place
}

function emptyRow() {
  return { total: 0, Booked: 0, CheckedIn: 0, Completed: 0, Cancelled: 0, NoShow: 0 };
}

function addTo(row, status) {
  row.total += 1;
  row[status] += 1;
}

function withRate(row) {
  return { ...row, noShowRate: noShowRate(row.Completed, row.NoShow) };
}

// Groups appointments (with doctor.user.name and doctor.department.name filled in)
// into totals, one row per department and one row per doctor
export function buildReport(appointments) {
  const totals = emptyRow();
  const departments = new Map();
  const doctors = new Map();

  for (const appt of appointments) {
    const department = appt.doctor?.department?.name || 'Unknown';
    const doctorId = String(appt.doctor?._id);

    if (!departments.has(department)) departments.set(department, { department, ...emptyRow() });
    if (!doctors.has(doctorId)) {
      doctors.set(doctorId, { doctor: appt.doctor?.user?.name || 'Unknown', department, ...emptyRow() });
    }

    addTo(totals, appt.status);
    addTo(departments.get(department), appt.status);
    addTo(doctors.get(doctorId), appt.status);
  }

  return {
    totals: withRate(totals),
    byDepartment: [...departments.values()].map(withRate).sort((a, b) => a.department.localeCompare(b.department)),
    byDoctor: [...doctors.values()].map(withRate).sort((a, b) => b.total - a.total || a.doctor.localeCompare(b.doctor)),
  };
}

// Rows for the CSV file: one per doctor and a total row at the end
export function reportCsvRows(report) {
  const toRow = (row, department, doctor) => ({
    Department: department,
    Doctor: doctor,
    Total: row.total,
    Booked: row.Booked,
    'Checked in': row.CheckedIn,
    Completed: row.Completed,
    'No-show': row.NoShow,
    Cancelled: row.Cancelled,
    'No-show rate (%)': row.noShowRate,
  });
  return [
    ...report.byDoctor.map((row) => toRow(row, row.department, row.doctor)),
    toRow(report.totals, 'All departments', 'All doctors'),
  ];
}
