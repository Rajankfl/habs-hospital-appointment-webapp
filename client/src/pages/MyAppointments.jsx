import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import SlotPicker from '../components/SlotPicker';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/dates';
import { stagger } from '../utils/motion';

// Reschedule / Cancel buttons for an upcoming appointment (US-06)
function ChangeButtons({ appointment, onChanged }) {
  const [moving, setMoving] = useState(false);
  const [selected, setSelected] = useState(null); // new { date, time }
  const [pickerKey, setPickerKey] = useState(0); // bump to reload the slots
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!appointment.canChange) {
    return (
      <div className="mt-4">
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled className="btn btn-outline min-h-10 py-2 text-sm">Reschedule</button>
          <button type="button" disabled className="btn btn-outline min-h-10 py-2 text-sm">Cancel</button>
        </div>
        <p className="mt-3 flex animate-fade items-start gap-2.5 rounded-xl bg-marigold-tint px-4 py-3 text-sm text-marigold-ink">
          <svg aria-hidden="true" className="mt-px flex-none" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="7" width="10" height="7" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>
          <span>Less than 2 hours to go, please call the hospital to change this appointment.</span>
        </p>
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
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => { setMoving(!moving); setSelected(null); setError(''); }} disabled={saving}
          aria-expanded={moving} className="btn btn-outline min-h-10 py-2 text-sm">
          {moving ? 'Close' : 'Reschedule'}
        </button>
        <button type="button" onClick={cancel} disabled={saving} className="btn btn-danger min-h-10 py-2 text-sm">
          Cancel
        </button>
      </div>

      {error && <p role="alert" className="alert-error mt-3">{error}</p>}

      {moving && (
        <div className="mt-4 animate-drop rounded-2xl bg-stone p-3 sm:p-4">
          <SlotPicker key={pickerKey} id={`move-${appointment._id}`} title="Pick a new time"
            doctorId={appointment.doctor._id} selected={selected} onSelect={setSelected} />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-soft">Your old time is freed once the move is saved.</p>
            <button type="button" onClick={move} disabled={!selected || saving} className="btn btn-primary w-full sm:w-auto">
              {selected ? `Move to ${formatDate(selected.date)} at ${selected.time}` : 'Pick a new time first'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AppointmentRow({ appointment, showButtons, onChanged, style }) {
  const past = !showButtons;
  return (
    <li style={style} className="card animate-rise overflow-hidden">
      <div className="flex">
        {/* time block, like the stub of a token */}
        <div className={`flex w-[104px] flex-none flex-col justify-center px-4 py-5 sm:w-32 ${past ? 'bg-stone-dark text-ink-soft' : 'bg-ink text-white'}`}>
          <p className={`text-sm ${past ? '' : 'text-[#c9cfdb]'}`}>{formatDate(appointment.date)}</p>
          <p className="font-mono text-[28px] font-semibold leading-tight tracking-[-0.05em] sm:text-[32px]">{appointment.startTime}</p>
        </div>
        <div className="min-w-0 flex-1 border-l-2 border-dashed border-line p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-display text-lg font-bold leading-snug">{appointment.doctor.name}</p>
              <p className="text-sm text-ink-soft">{appointment.doctor.specialty} · {appointment.doctor.department}</p>
            </div>
            <StatusBadge status={appointment.status} />
          </div>
          <p className="mt-2 font-mono text-xs text-muted">{appointment.reference}</p>
        </div>
      </div>
      {showButtons && (
        <div className="border-t border-line px-4 pb-4 sm:px-5 sm:pb-5">
          <ChangeButtons appointment={appointment} onChanged={onChanged} />
        </div>
      )}
    </li>
  );
}

function BookNow() {
  return <Link to="/doctors" className="btn btn-primary mt-5">Book now</Link>;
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

  if (error) return <main className="mx-auto max-w-3xl px-4 py-16"><p role="alert" className="alert-error">{error}</p></main>;
  if (!data) return <p className="p-8 text-center text-ink-soft">Loading...</p>;

  const hasNone = data.upcoming.length === 0 && data.history.length === 0;
  const list = tab === 'upcoming' ? data.upcoming : data.history;
  const tabs = [['upcoming', 'Upcoming', data.upcoming.length], ['history', 'History', data.history.length]];

  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:px-6 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">My appointments</h1>
          <p className="mt-2 text-[17px] text-ink-soft">Upcoming visits come first. You can change them up to 2 hours before.</p>
        </div>
        {!hasNone && <Link to="/doctors" className="btn btn-dark">Book another</Link>}
      </div>
      {notice && <p role="status" className="alert-success mt-6">{notice}</p>}

      {hasNone ? (
        <div className="mt-8 animate-rise rounded-2xl border-2 border-dashed border-line-strong px-6 py-12 text-center">
          <p className="font-display text-2xl font-bold">No appointments yet</p>
          <p className="mt-1 text-ink-soft">Find a doctor and pick a free time, it takes about a minute.</p>
          <BookNow />
        </div>
      ) : (
        <>
          <div role="tablist" aria-label="Appointments" className="mt-7 inline-flex gap-1 rounded-full border border-line bg-white p-1">
            {tabs.map(([key, label, count]) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
                className={`flex min-h-10 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition-colors duration-200 ${tab === key
                  ? 'bg-ink text-white'
                  : 'text-ink-soft hover:text-ink'}`}>
                {label}
                <span className={`rounded-full px-2 py-0.5 font-mono text-xs ${tab === key ? 'bg-white/15' : 'bg-stone'}`}>{count}</span>
              </button>
            ))}
          </div>

          {list.length === 0 ? (
            <div className="mt-6 rounded-2xl border-2 border-dashed border-line-strong px-6 py-10 text-center">
              <p className="font-display text-xl font-bold">{tab === 'upcoming' ? 'No upcoming appointments' : 'No past appointments'}</p>
              {tab === 'upcoming' && <BookNow />}
            </div>
          ) : (
            <ul key={tab} className="mt-5 space-y-4">
              {list.map((a, i) => (
                <AppointmentRow key={a._id} style={stagger(i, 60)} appointment={a} showButtons={tab === 'upcoming'} onChanged={handleChanged} />
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
