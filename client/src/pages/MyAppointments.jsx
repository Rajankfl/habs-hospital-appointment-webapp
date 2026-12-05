import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import SlotPicker from '../components/SlotPicker';
import { formatDate } from '../utils/dates';

const STATUS = {
  Booked: { label: 'Booked', style: 'bg-sky-100 text-sky-800' },
  CheckedIn: { label: 'Checked in', style: 'bg-amber-100 text-amber-800' },
  Completed: { label: 'Completed', style: 'bg-green-100 text-green-800' },
  Cancelled: { label: 'Cancelled', style: 'bg-slate-200 text-slate-700' },
  NoShow: { label: 'No-show', style: 'bg-red-100 text-red-800' },
};

function StatusBadge({ status }) {
  const { label, style } = STATUS[status] || { label: status, style: 'bg-slate-100 text-slate-700' };
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>{label}</span>;
}

// Reschedule / Cancel buttons for an upcoming appointment (US-06)
function ChangeButtons({ appointment, onChanged }) {
  const [moving, setMoving] = useState(false);
  const [selected, setSelected] = useState(null); // new { date, time }
  const [pickerKey, setPickerKey] = useState(0); // bump to reload the slots
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!appointment.canChange) {
    return (
      <div className="mt-3">
        <div className="flex gap-2">
          <button type="button" disabled className="cursor-not-allowed rounded border border-slate-200 px-3 py-1.5 text-sm text-slate-400">Reschedule</button>
          <button type="button" disabled className="cursor-not-allowed rounded border border-slate-200 px-3 py-1.5 text-sm text-slate-400">Cancel</button>
        </div>
        <p className="mt-2 text-sm text-amber-700">Less than 2 hours to go, please call the hospital to change this appointment.</p>
      </div>
    );
  }

  async function cancel() {
    if (!window.confirm(`Cancel your appointment on ${formatDate(appointment.date)} at ${appointment.startTime}?`)) return;
    setSaving(true);
    setError('');
    try {
      await api.patch(`/appointments/${appointment._id}/cancel`);
      onChanged('Appointment cancelled');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel, please try again');
      setSaving(false);
    }
  }

  async function move() {
    setSaving(true);
    setError('');
    try {
      const res = await api.patch(`/appointments/${appointment._id}/reschedule`, { date: selected.date, startTime: selected.time });
      onChanged(`Appointment moved to ${formatDate(res.data.date)} at ${res.data.startTime}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not move the appointment, please try again');
      setSelected(null);
      setPickerKey((k) => k + 1); // show the latest free slots
      setSaving(false);
    }
  }

  return (
    <div className="mt-3">
      <div className="flex gap-2">
        <button type="button" onClick={() => { setMoving(!moving); setSelected(null); setError(''); }} disabled={saving}
          className="rounded border border-sky-700 px-3 py-1.5 text-sm text-sky-700 hover:bg-sky-50">
          {moving ? 'Close' : 'Reschedule'}
        </button>
        <button type="button" onClick={cancel} disabled={saving}
          className="rounded border border-red-600 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60">
          Cancel
        </button>
      </div>

      {error && <p className="mt-2 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {moving && (
        <div className="mt-2 rounded border border-slate-200 bg-slate-50 p-3">
          <SlotPicker key={pickerKey} doctorId={appointment.doctor._id} selected={selected} onSelect={setSelected} />
          <button type="button" onClick={move} disabled={!selected || saving}
            className="mt-4 w-full rounded bg-sky-700 px-4 py-2 text-white hover:bg-sky-800 disabled:bg-slate-300 sm:w-auto">
            {selected ? `Move to ${formatDate(selected.date)} at ${selected.time}` : 'Pick a new time'}
          </button>
        </div>
      )}
    </div>
  );
}

function AppointmentRow({ appointment, showButtons, onChanged }) {
  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-slate-900">{formatDate(appointment.date)} at {appointment.startTime}</p>
          <p className="text-slate-700">{appointment.doctor.name}</p>
          <p className="text-sm text-slate-500">{appointment.doctor.specialty} · {appointment.doctor.department}</p>
        </div>
        <StatusBadge status={appointment.status} />
      </div>
      <p className="mt-2 text-xs text-slate-400">Ref: {appointment.reference}</p>
      {showButtons && <ChangeButtons appointment={appointment} onChanged={onChanged} />}
    </li>
  );
}

function BookNow() {
  return (
    <Link to="/doctors" className="mt-4 inline-block rounded bg-sky-700 px-5 py-2 text-white hover:bg-sky-800">
      Book now
    </Link>
  );
}

// Patient dashboard (US-05): upcoming appointments first, past ones under History
export default function MyAppointments() {
  const [data, setData] = useState(null); // { upcoming, history }
  const [error, setError] = useState('');
  const [tab, setTab] = useState('upcoming');
  const [notice, setNotice] = useState(''); // "Appointment cancelled" etc.

  function load() {
    return api.get('/appointments/me')
      .then((res) => setData(res.data))
      .catch(() => setError('Could not load your appointments, please try again'));
  }

  useEffect(() => {
    load();
  }, []);

  function handleChanged(message) {
    setNotice(message);
    load();
  }

  if (error) return <p className="p-8 text-center text-red-700">{error}</p>;
  if (!data) return <p className="p-8 text-center text-slate-500">Loading...</p>;

  const hasNone = data.upcoming.length === 0 && data.history.length === 0;
  const list = tab === 'upcoming' ? data.upcoming : data.history;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold text-sky-800">My appointments</h1>
      {notice && <p className="mt-4 rounded bg-green-50 px-3 py-2 text-green-800">{notice}</p>}

      {hasNone ? (
        <div className="mt-8 rounded-lg border border-dashed border-slate-300 p-8 text-center">
          <p className="text-lg text-slate-700">No appointments yet</p>
          <BookNow />
        </div>
      ) : (
        <>
          <div className="mt-6 flex border-b border-slate-200" role="tablist">
            {[['upcoming', `Upcoming (${data.upcoming.length})`], ['history', `History (${data.history.length})`]].map(([key, label]) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
                className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${tab === key
                  ? 'border-sky-700 text-sky-800'
                  : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                {label}
              </button>
            ))}
          </div>

          {list.length === 0 ? (
            <div className="mt-6 text-center">
              <p className="text-slate-600">{tab === 'upcoming' ? 'No upcoming appointments' : 'No past appointments'}</p>
              {tab === 'upcoming' && <BookNow />}
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {list.map((a) => (
                <AppointmentRow key={a._id} appointment={a} showButtons={tab === 'upcoming'} onChanged={handleChanged} />
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
