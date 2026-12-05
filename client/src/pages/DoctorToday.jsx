import { useEffect, useState } from 'react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/dates';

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

  if (!data) return <p className="p-8 text-center text-slate-500">{error || 'Loading...'}</p>;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold text-sky-800">Today's appointments</h1>
      <p className="mt-1 text-slate-600">{formatDate(data.date)}</p>

      {error && <p className="mt-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {data.appointments.length === 0 ? (
        <p className="mt-8 rounded-lg border border-dashed border-slate-300 p-8 text-center text-slate-600">No appointments today</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {data.appointments.map((a) => {
            const open = a.status === 'Booked' || a.status === 'CheckedIn';
            return (
              <li key={a._id}
                className={`rounded-lg border p-4 ${a.status === 'CheckedIn' ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-white'}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">{a.startTime} · {a.patient.name}</p>
                    <p className="text-sm text-slate-600">{a.reason}</p>
                    <p className="text-xs text-slate-400">{a.patient.phone} · {a.reference}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
                {open && (
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => mark(a._id, 'Completed')} disabled={savingId === a._id}
                      className="rounded bg-green-700 px-3 py-1.5 text-sm text-white hover:bg-green-800 disabled:opacity-60">
                      Completed
                    </button>
                    <button type="button" onClick={() => mark(a._id, 'NoShow')} disabled={savingId === a._id}
                      className="rounded border border-red-600 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60">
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
