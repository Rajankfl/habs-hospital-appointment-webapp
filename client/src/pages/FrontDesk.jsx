import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { useNotice } from '../hooks/useNotice';
import { formatDate } from '../utils/dates';
import { stagger } from '../utils/motion';

// Front desk (US-10): today's appointments for every doctor. When a patient arrives,
// the receptionist clicks Check in and the doctor's daily list shows them as Checked in.
export default function FrontDesk() {
  const [data, setData] = useState(null); // { date, appointments }
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [notice, setNotice] = useNotice();

  function load() {
    return api.get('/appointments/today')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load today\'s appointments'));
  }

  useEffect(() => {
    load();
  }, []);

  async function checkIn(appointment) {
    setSavingId(appointment._id);
    setError('');
    try {
      await api.patch(`/appointments/${appointment._id}/status`, { status: 'CheckedIn' });
      setNotice(`${appointment.patient.name} checked in`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not check in, please try again');
    } finally {
      setSavingId(null);
    }
  }

  if (!data) {
    return error
      ? <main className="mx-auto max-w-3xl px-4 py-16"><p role="alert" className="alert-error">{error}</p></main>
      : <p className="p-8 text-center text-ink-soft">Loading...</p>;
  }

  // filter by patient name, phone, doctor or reference
  const text = search.trim().toLowerCase();
  const list = data.appointments.filter((a) =>
    !text || [a.patient.name, a.patient.phone, a.doctor.name, a.reference].some((v) => v.toLowerCase().includes(text)));

  const count = (status) => data.appointments.filter((a) => a.status === status).length;
  const boxes = [
    ['Visits today', data.appointments.length, 'bg-white'],
    ['Waiting to arrive', count('Booked'), 'bg-indigo-tint'],
    ['Checked in', count('CheckedIn'), 'bg-marigold-tint'],
    ['Seen', count('Completed'), 'bg-juniper-tint'],
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow font-semibold">Front desk · {formatDate(data.date)}</p>
          <h1 className="page-title mt-1">Today's check-in</h1>
        </div>
        <Link to="/front-desk/book" className="btn btn-primary">Book a walk-in</Link>
      </div>

      <dl className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {boxes.map(([label, value, bg], i) => (
          <div key={label} style={stagger(i, 60)} className={`animate-rise rounded-2xl border border-line p-4 ${bg}`}>
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd key={value} className="mt-1 animate-pop font-mono text-3xl font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <label className="label mt-7">
        Find on today's list
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Patient name, phone, doctor or reference" className="input" />
      </label>

      {error && <p role="alert" className="alert-error mt-5">{error}</p>}
      {notice && <p role="status" className="mt-5 animate-drop rounded-xl bg-juniper-tint px-4 py-3 text-sm font-semibold text-juniper">{notice}</p>}

      {data.appointments.length === 0 ? (
        <div className="mt-8 animate-rise rounded-2xl border-2 border-dashed border-line-strong px-6 py-12 text-center">
          <p className="font-display text-2xl font-bold">No appointments today</p>
          <p className="mt-1 text-ink-soft">Walk-in bookings for today will show up here.</p>
          <Link to="/front-desk/book" className="btn btn-dark mt-5">Book a walk-in</Link>
        </div>
      ) : list.length === 0 ? (
        <p className="mt-8 text-center text-ink-soft">Nothing on today's list matches "{search}".</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {list.map((a, i) => {
            const waiting = a.status === 'CheckedIn';
            const done = !['Booked', 'CheckedIn'].includes(a.status);
            return (
              <li key={a._id} style={stagger(i + 2, 40)}
                className={`flex animate-rise flex-col gap-3 rounded-2xl border p-4 transition-colors duration-300 sm:flex-row sm:items-center sm:p-5 ${
                  waiting ? 'border-marigold bg-marigold-tint' : 'border-line bg-white'}`}>
                <p className={`font-mono text-[26px] font-semibold leading-none tracking-[-0.05em] sm:w-24 ${done ? 'text-off-ink' : ''}`}>{a.startTime}</p>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-lg font-bold">{a.patient.name}</p>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="mt-0.5 text-ink-soft">{a.doctor.name} · {a.doctor.department}</p>
                  <p className="mt-1 font-mono text-xs text-muted">{a.patient.phone} · {a.reference}</p>
                </div>
                {a.status === 'Booked' && (
                  <button type="button" onClick={() => checkIn(a)} disabled={savingId === a._id}
                    className="btn btn-dark min-h-10 flex-none py-2 text-sm">
                    {savingId === a._id ? 'Checking in...' : 'Check in'}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
