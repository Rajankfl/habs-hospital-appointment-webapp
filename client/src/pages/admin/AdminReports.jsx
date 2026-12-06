import { useEffect, useState } from 'react';
import api from '../../api/client';
import RankedBars from '../../components/admin/RankedBars';
import { addDays, formatDate, todayString } from '../../utils/dates';
import { stagger } from '../../utils/motion';

function thisMonth() {
  const today = todayString();
  const first = `${today.slice(0, 8)}01`;
  const last = addDays(addDays(first, 31).slice(0, 8) + '01', -1); // day before the 1st of next month
  return { from: first, to: last };
}

const PRESETS = [
  ['Last 7 days', () => ({ from: addDays(todayString(), -6), to: todayString() })],
  ['Last 30 days', () => ({ from: addDays(todayString(), -29), to: todayString() })],
  ['This month', thisMonth],
];

// Admin reports (US-09): appointments per department and doctor, and the no-show rate, for a date range
export default function AdminReports() {
  const [range, setRange] = useState(thisMonth);
  const [form, setForm] = useState(range); // the date inputs, applied with "Show report"
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let ignore = false;
    api.get('/admin/reports', { params: range })
      .then((res) => { if (!ignore) { setReport(res.data); setError(''); } })
      .catch((err) => { if (!ignore) setError(err.response?.data?.message || 'Could not load the report'); });
    return () => { ignore = true; };
  }, [range]);

  function apply(next) {
    setForm(next);
    setRange(next);
  }

  // The CSV needs the login token, so it is fetched with axios and then saved as a file
  async function exportCsv() {
    setExporting(true);
    try {
      const res = await api.get('/admin/reports/export.csv', { params: range, responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `habs-report-${range.from}-to-${range.to}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Could not export the report, please try again');
    } finally {
      setExporting(false);
    }
  }

  const t = report?.totals;
  const tiles = t && [
    ['Appointments', t.total, 'bg-white'],
    ['Completed', t.Completed, 'bg-juniper-tint'],
    ['No-shows', t.NoShow, 'bg-rhodo-tint'],
    ['Cancelled', t.Cancelled, 'bg-off'],
    ['Still to come', t.Booked + t.CheckedIn, 'bg-indigo-tint'],
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="mt-2 text-[17px] text-ink-soft">
            {formatDate(range.from)} – {formatDate(range.to)} · appointments by department and doctor
          </p>
        </div>
        <button type="button" onClick={exportCsv} disabled={exporting || !report} className="btn btn-outline">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v8m-3.5-3.5L8 10l3.5-3.5M2.5 12.5v1h11v-1" /></svg>
          {exporting ? 'Exporting...' : 'Export CSV'}
        </button>
      </div>

      {/* date range */}
      <form onSubmit={(e) => { e.preventDefault(); apply(form); }}
        className="card mt-6 flex flex-wrap items-end gap-4 p-5">
        <label className="label">
          From
          <input type="date" value={form.from} max={form.to} onChange={(e) => setForm({ ...form, from: e.target.value })} className="input font-mono" required />
        </label>
        <label className="label">
          To
          <input type="date" value={form.to} min={form.from} onChange={(e) => setForm({ ...form, to: e.target.value })} className="input font-mono" required />
        </label>
        <button type="submit" className="btn btn-dark h-[50px] rounded-[10px]">Show report</button>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          {PRESETS.map(([label, make]) => {
            const preset = make();
            const on = preset.from === range.from && preset.to === range.to;
            return (
              <button key={label} type="button" onClick={() => apply(preset)} aria-pressed={on}
                className={`rounded-full border-[1.5px] px-3.5 py-2 text-sm font-semibold transition-colors duration-200 ${
                  on ? 'border-ink bg-ink text-white' : 'border-line-strong bg-white text-ink-soft hover:border-ink hover:text-ink'}`}>
                {label}
              </button>
            );
          })}
        </div>
      </form>

      {error && <p role="alert" className="alert-error mt-5">{error}</p>}

      {!report && !error && (
        <div aria-busy="true" aria-label="Loading report" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton h-[92px] rounded-2xl" />)}
        </div>
      )}

      {report && (
        <div key={`${report.from}-${report.to}`}>
          {/* numbers */}
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div style={stagger(0, 50)} className="col-span-2 animate-rise rounded-2xl bg-ink p-4 text-white sm:col-span-1 lg:col-span-1">
              <dt className="text-sm text-[#c9cfdb]">No-show rate</dt>
              <dd className="mt-1 font-mono text-3xl font-semibold">{t.noShowRate}%</dd>
              <dd className="mt-1 text-xs text-[#c9cfdb]">no-shows ÷ (completed + no-shows)</dd>
            </div>
            {tiles.map(([label, value, bg], i) => (
              <div key={label} style={stagger(i + 1, 50)} className={`animate-rise rounded-2xl border border-line p-4 ${bg}`}>
                <dt className="text-sm text-ink-soft">{label}</dt>
                <dd className="mt-1 font-mono text-3xl font-semibold">{value}</dd>
              </div>
            ))}
          </dl>

          {t.total === 0 ? (
            <div className="mt-6 animate-rise rounded-2xl border-2 border-dashed border-line-strong px-6 py-12 text-center">
              <p className="font-display text-2xl font-bold">No appointments in these dates</p>
              <p className="mt-1 text-ink-soft">Try a wider range, for example the last 30 days.</p>
            </div>
          ) : (
            <>
              <div className="mt-5 grid gap-5 lg:grid-cols-2">
                <section style={stagger(2, 80)} className="card animate-rise p-5 sm:p-6" aria-labelledby="dept-chart">
                  <h2 id="dept-chart" className="text-xl font-bold tracking-tight">Appointments per department</h2>
                  <p className="mb-3 text-sm text-ink-soft">All statuses, including cancelled</p>
                  <RankedBars color="#1f3a8a" valueLabel="Appointments"
                    rows={report.byDepartment.map((d) => ({ label: d.department, value: d.total, note: `${d.Completed} completed · ${d.NoShow} no-show · ${d.Cancelled} cancelled` }))} />
                </section>
                <section style={stagger(3, 80)} className="card animate-rise p-5 sm:p-6" aria-labelledby="rate-chart">
                  <h2 id="rate-chart" className="text-xl font-bold tracking-tight">No-show rate per department</h2>
                  <p className="mb-3 text-sm text-ink-soft">Share of due visits where the patient did not come</p>
                  <RankedBars color="#b4173a" valueLabel="No-show rate" unit="%" max={Math.max(10, ...report.byDepartment.map((d) => d.noShowRate))}
                    rows={report.byDepartment.map((d) => ({ label: d.department, value: d.noShowRate, note: `${d.NoShow} of ${d.Completed + d.NoShow} due visits` }))} />
                </section>
              </div>

              <section style={stagger(4, 80)} className="card mt-5 animate-rise p-5 sm:p-6" aria-labelledby="doctor-chart">
                <h2 id="doctor-chart" className="text-xl font-bold tracking-tight">Appointments per doctor</h2>
                <p className="mb-3 text-sm text-ink-soft">Busiest first</p>
                <RankedBars color="#1f3a8a" valueLabel="Appointments" labelWidth={160}
                  rows={report.byDoctor.map((d) => ({ label: d.doctor, value: d.total, note: d.department }))} />
              </section>

              {/* the same numbers as a table, also for screen readers */}
              <section style={stagger(5, 80)} className="card mt-5 animate-rise overflow-x-auto" aria-labelledby="doctor-table">
                <h2 id="doctor-table" className="px-5 pt-5 text-xl font-bold tracking-tight sm:px-6">By doctor</h2>
                <table className="mt-3 w-full min-w-[720px] text-left text-sm">
                  <thead className="border-y border-line bg-stone/60">
                    <tr>
                      {['Doctor', 'Department', 'Total', 'Completed', 'No-show', 'Cancelled', 'Still to come', 'No-show rate'].map((h, i) => (
                        <th key={h} scope="col" className={`eyebrow px-4 py-3 font-semibold ${i > 1 ? 'text-right' : ''} first:pl-5 sm:first:pl-6`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {report.byDoctor.map((d) => (
                      <tr key={d.doctor} className="transition-colors hover:bg-stone/50">
                        <td className="whitespace-nowrap px-4 py-3 pl-5 font-semibold sm:pl-6">{d.doctor}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-ink-soft">{d.department}</td>
                        {[d.total, d.Completed, d.NoShow, d.Cancelled, d.Booked + d.CheckedIn].map((v, i) => (
                          <td key={i} className="px-4 py-3 text-right font-mono">{v}</td>
                        ))}
                        <td className="px-4 py-3 pr-5 text-right font-mono font-semibold sm:pr-6">{d.noShowRate}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          )}
        </div>
      )}
    </>
  );
}
