import { useEffect, useState } from 'react';
import api from '../api/client';
import { formatDate, todayString } from '../utils/dates';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function toTime(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

// Start times of the slots in one working day, e.g. ['09:00', '09:20', ...]
function slotTimes(startTime, endTime, slotMinutes) {
  if (!startTime || !endTime) return [];
  const times = [];
  for (let t = toMinutes(startTime); t + slotMinutes <= toMinutes(endTime); t += slotMinutes) times.push(toTime(t));
  return times;
}

// Doctor's My Schedule page (US-07): working days, hours, slot length and leave dates
export default function DoctorSchedule() {
  const [form, setForm] = useState(null); // { workingDays, startTime, endTime, slotMinutes, leaveDates }
  const [newLeave, setNewLeave] = useState('');
  const [clashes, setClashes] = useState(null); // bookings that clash, waiting for confirm
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/schedule/me')
      .then((res) => setForm(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load your schedule'));
  }, []);

  function update(changes) {
    setForm({ ...form, ...changes });
    setClashes(null);
    setNotice('');
  }

  function toggleDay(day) {
    const days = form.workingDays.includes(day) ? form.workingDays.filter((d) => d !== day) : [...form.workingDays, day];
    update({ workingDays: days.sort() });
  }

  function addLeave() {
    if (!newLeave || form.leaveDates.includes(newLeave)) return;
    update({ leaveDates: [...form.leaveDates, newLeave].sort() });
    setNewLeave('');
  }

  async function save(confirm = false) {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const res = await api.put('/schedule/me', form, { params: confirm ? { confirm: true } : {} });
      setForm(res.data.schedule);
      setClashes(null);
      const count = res.data.cancelled.length;
      setNotice(count > 0 ? `Schedule saved. ${count} appointment(s) cancelled and the patients emailed.` : 'Schedule saved');
    } catch (err) {
      if (err.response?.status === 409) {
        setClashes(err.response.data.clashes); // ask the doctor to confirm
      } else {
        setError(err.response?.data?.message || 'Could not save, please try again');
      }
    } finally {
      setSaving(false);
    }
  }

  if (!form) {
    return error
      ? <main className="mx-auto max-w-3xl px-4 py-16"><p role="alert" className="alert-error">{error}</p></main>
      : <p className="p-8 text-center text-ink-soft">Loading...</p>;
  }

  const today = todayString();
  const times = slotTimes(form.startTime, form.endTime, form.slotMinutes);
  const preview = times.length > 6 ? [...times.slice(0, 3), '…', ...times.slice(-2)] : times;

  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:px-6 sm:pt-12">
      <h1 className="page-title">My schedule</h1>
      <p className="mt-2 text-[17px] text-ink-soft">Patients can only book free slots inside these hours.</p>

      <form onSubmit={(e) => { e.preventDefault(); save(); }} className="mt-7 space-y-5" noValidate>
        <section className="card animate-rise space-y-6 p-5 sm:p-6">
          <fieldset>
            <legend className="label">Working days</legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {DAYS.map((name, day) => {
                const on = form.workingDays.includes(day);
                return (
                  <button key={name} type="button" aria-pressed={on} onClick={() => toggleDay(day)}
                    className={`min-h-11 w-[52px] rounded-xl border-[1.5px] text-sm font-semibold transition-[color,background-color,border-color,transform] duration-150 active:scale-95 ${
                      on ? 'border-ink bg-ink text-white' : 'border-line-strong bg-white text-ink-soft hover:border-ink'}`}>
                    {name}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
            <div className="grid grid-cols-2 gap-4 sm:contents">
              <label className="label">
                Start
                <input type="time" value={form.startTime} onChange={(e) => update({ startTime: e.target.value })} className="input font-mono" />
              </label>
              <label className="label">
                End
                <input type="time" value={form.endTime} onChange={(e) => update({ endTime: e.target.value })} className="input font-mono" />
              </label>
            </div>
            <fieldset>
              <legend className="label">Slot length</legend>
              <div className="mt-1.5 inline-flex rounded-[10px] border-[1.5px] border-line-strong bg-stone p-1">
                {[15, 20, 30].map((m) => (
                  <button key={m} type="button" aria-pressed={form.slotMinutes === m} onClick={() => update({ slotMinutes: m })}
                    className={`min-h-9 rounded-md px-3.5 text-sm font-semibold transition-[color,background-color,box-shadow] duration-200 ${form.slotMinutes === m ? 'bg-white text-ink shadow-sm' : 'text-ink-soft hover:text-ink'}`}>
                    {m} min
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <p className="rounded-xl bg-stone px-4 py-3 text-sm text-ink-soft">
            {times.length > 0 ? (
              <>That gives <b className="text-ink">{times.length} slots</b> a day: <span className="font-mono text-ink">{preview.join(', ')}</span></>
            ) : 'These hours give no slots, check the start and end time.'}
          </p>
        </section>

        <section style={{ animationDelay: '80ms' }} className="card animate-rise p-5 sm:p-6">
          <fieldset>
            <legend className="label">Leave days</legend>
            <p className="mt-0.5 text-sm text-ink-soft">No slots are shown on these days. Patients already booked get an email.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input type="date" value={newLeave} min={today} onChange={(e) => setNewLeave(e.target.value)} aria-label="Leave date"
                className="rounded-[10px] border-[1.5px] border-line-strong bg-white px-3 py-2.5 text-ink focus:border-ink focus:outline-none" />
              <button type="button" onClick={addLeave} disabled={!newLeave} className="btn btn-outline min-h-11 py-2">Add</button>
            </div>
            {form.leaveDates.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No leave days</p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-2">
                {form.leaveDates.map((d) => (
                  <li key={d} className="flex animate-pop items-center gap-1 rounded-full bg-rhodo-tint py-1 pl-3.5 pr-1 text-sm font-semibold text-rhodo-dark">
                    {formatDate(d)}
                    <button type="button" aria-label={`Remove ${d}`} onClick={() => update({ leaveDates: form.leaveDates.filter((x) => x !== d) })}
                      className="flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-white">×</button>
                  </li>
                ))}
              </ul>
            )}
          </fieldset>
        </section>

        {error && <p role="alert" className="alert-error">{error}</p>}
        {notice && <p role="status" className="alert-success">{notice}</p>}

        {clashes ? (
          <div role="alert" className="animate-drop rounded-2xl border-[1.5px] border-marigold bg-marigold-tint p-5">
            <p className="font-display text-lg font-bold">{clashes.length} booked appointment(s) clash with this schedule</p>
            <p className="mt-0.5 text-sm text-marigold-ink">If you continue they will be cancelled and the patients emailed.</p>
            <ul className="mt-3 divide-y divide-[#f0dca6] rounded-xl bg-white/70 text-sm">
              {clashes.map((c) => (
                <li key={c._id} className="flex flex-wrap gap-x-3 px-3.5 py-2.5">
                  <span className="font-mono font-semibold">{formatDate(c.date)} {c.startTime}</span>
                  <span>{c.patient.name} ({c.patient.phone})</span>
                  <span className="font-mono text-muted">{c.reference}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => save(true)} disabled={saving} className="btn btn-primary">
                Save and cancel these appointments
              </button>
              <button type="button" onClick={() => setClashes(null)} className="btn btn-outline">Go back and edit</button>
            </div>
          </div>
        ) : (
          <button type="submit" disabled={saving} className="btn btn-dark w-full sm:w-auto sm:px-8">
            {saving ? 'Saving...' : 'Save schedule'}
          </button>
        )}
      </form>
    </main>
  );
}
