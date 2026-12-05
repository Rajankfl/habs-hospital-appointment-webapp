import { useEffect, useState } from 'react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/dates';
import { stagger } from '../utils/motion';

// Doctor's list for today (US-07). Checked-in patients are highlighted.
export default function DoctorToday() {
  const [data, setData] = useState(null); // { date, appointments }
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

  function load() {
    return api.get('/appointments/doctor/today')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load today\'s list'));
  }

  useEffect(() => {
    load();
  }, []);

  async function mark(id, status) {
    setSavingId(id);
    setError('');
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save, please try again');
    } finally {
      setSavingId(null);
    }
  }

  if (!data) {
    return error
      ? <main className="mx-auto max-w-3xl px-4 py-16"><p role="alert" className="alert-error">{error}</p></main>
      : <p className="p-8 text-center text-ink-soft">Loading...</p>;
  }

  const list = data.appointments;
  const count = (...statuses) => list.filter((a) => statuses.includes(a.status)).length;
  const boxes = [
    ['Visits today', list.length, 'bg-white'],
    ['Waiting now', count('CheckedIn'), 'bg-marigold-tint'],
    ['Done', count('Completed', 'NoShow'), 'bg-juniper-tint'],
    ['Still to come', count('Booked'), 'bg-indigo-tint'],
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 pb-16 pt-10 sm:px-6 sm:pt-12">
      <p className="eyebrow font-semibold">{formatDate(data.date)}</p>
      <h1 className="page-title mt-1">Today's appointments</h1>

      <dl className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {boxes.map(([label, value, bg], i) => (
          <div key={label} style={stagger(i, 60)} className={`animate-rise rounded-2xl border border-line p-4 ${bg}`}>
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd key={value} className="mt-1 animate-pop font-mono text-3xl font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      {error && <p role="alert" className="alert-error mt-5">{error}</p>}

      {list.length === 0 ? (
        <div className="mt-8 animate-rise rounded-2xl border-2 border-dashed border-line-strong px-6 py-12 text-center">
          <p className="font-display text-2xl font-bold">No appointments today</p>
          <p className="mt-1 text-ink-soft">New bookings show up here as soon as they are made.</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {list.map((a, i) => {
            const open = a.status === 'Booked' || a.status === 'CheckedIn';
            const waiting = a.status === 'CheckedIn';
            return (
              <li key={a._id} style={stagger(i + 2, 50)}
                className={`flex animate-rise flex-col gap-4 rounded-2xl border p-4 transition-colors duration-300 sm:flex-row sm:items-center sm:p-5 ${
                  waiting ? 'border-marigold bg-marigold-tint shadow-[inset_4px_0_0_var(--color-marigold)]' : 'border-line bg-white'}`}>
                <p className={`font-mono text-[26px] font-semibold leading-none tracking-[-0.05em] sm:w-24 ${open ? '' : 'text-off-ink'}`}>{a.startTime}</p>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {waiting && (
                      <span aria-hidden="true" className="relative flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-marigold opacity-70" />
                        <span className="relative h-2.5 w-2.5 rounded-full bg-marigold" />
                      </span>
                    )}
                    <p className="font-display text-lg font-bold">{a.patient.name}</p>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="mt-0.5 text-ink-soft">{a.reason}</p>
                  <p className="mt-1 font-mono text-xs text-muted">{a.patient.phone} · {a.reference}</p>
                </div>
                {open && (
                  <div className="flex flex-none gap-2">
                    <button type="button" onClick={() => mark(a._id, 'Completed')} disabled={savingId === a._id}
                      className="btn min-h-10 bg-juniper py-2 text-sm text-white hover:bg-juniper/90">
                      Completed
                    </button>
                    <button type="button" onClick={() => mark(a._id, 'NoShow')} disabled={savingId === a._id}
                      className="btn btn-danger min-h-10 py-2 text-sm">
                      No-show
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
