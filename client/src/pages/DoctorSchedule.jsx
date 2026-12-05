import { useEffect, useState } from 'react';
import api from '../api/client';
import { formatDate, todayString } from '../utils/dates';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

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

  if (!form) return <p className="p-8 text-center text-slate-500">{error || 'Loading...'}</p>;

  const today = todayString();

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-sky-800">My schedule</h1>
      <p className="mt-1 text-slate-600">Patients can only book free slots inside these hours.</p>

      <form onSubmit={(e) => { e.preventDefault(); save(); }} className="mt-6 space-y-6" noValidate>
        <fieldset>
          <legend className="text-sm font-medium text-slate-700">Working days</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {DAYS.map((name, day) => {
              const on = form.workingDays.includes(day);
              return (
                <button key={name} type="button" aria-pressed={on} onClick={() => toggleDay(day)}
                  className={`w-14 rounded border py-2 text-sm font-medium ${on ? 'border-sky-700 bg-sky-700 text-white' : 'border-slate-300 text-slate-600 hover:bg-slate-50'}`}>
                  {name}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <label className="block text-sm font-medium text-slate-700">
            Start
            <input type="time" value={form.startTime} onChange={(e) => update({ startTime: e.target.value })}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 font-normal" />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            End
            <input type="time" value={form.endTime} onChange={(e) => update({ endTime: e.target.value })}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 font-normal" />
          </label>
          <label className="col-span-2 block text-sm font-medium text-slate-700 sm:col-span-1">
            Slot length
            <select value={form.slotMinutes} onChange={(e) => update({ slotMinutes: Number(e.target.value) })}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 font-normal">
              {[15, 20, 30].map((m) => <option key={m} value={m}>{m} minutes</option>)}
            </select>
          </label>
        </div>

        <fieldset>
          <legend className="text-sm font-medium text-slate-700">Leave days</legend>
          <div className="mt-2 flex gap-2">
            <input type="date" value={newLeave} min={today} onChange={(e) => setNewLeave(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2" />
            <button type="button" onClick={addLeave} disabled={!newLeave}
              className="rounded border border-sky-700 px-4 py-2 text-sm text-sky-700 hover:bg-sky-50 disabled:opacity-50">
              Add
            </button>
          </div>
          {form.leaveDates.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">No leave days</p>
          ) : (
            <ul className="mt-2 flex flex-wrap gap-2">
              {form.leaveDates.map((d) => (
                <li key={d} className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                  {formatDate(d)}
                  <button type="button" aria-label={`Remove ${d}`} onClick={() => update({ leaveDates: form.leaveDates.filter((x) => x !== d) })}
                    className="text-slate-500 hover:text-red-700">×</button>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        {error && <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {notice && <p className="rounded bg-green-50 px-3 py-2 text-sm text-green-800">{notice}</p>}

        {clashes ? (
          <div className="rounded border border-amber-300 bg-amber-50 p-4">
            <p className="font-medium text-amber-900">
              {clashes.length} booked appointment(s) clash with this schedule. If you continue they will be cancelled and the patients emailed.
            </p>
            <ul className="mt-2 space-y-1 text-sm text-amber-900">
              {clashes.map((c) => (
                <li key={c._id}>{formatDate(c.date)} {c.startTime} – {c.patient.name} ({c.patient.phone}) · {c.reference}</li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => save(true)} disabled={saving}
                className="rounded bg-amber-700 px-4 py-2 text-sm text-white hover:bg-amber-800 disabled:opacity-60">
                Save and cancel these appointments
              </button>
              <button type="button" onClick={() => setClashes(null)}
                className="rounded border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-white">
                Go back and edit
              </button>
            </div>
          </div>
        ) : (
          <button type="submit" disabled={saving}
            className="w-full rounded bg-sky-700 py-3 text-white hover:bg-sky-800 disabled:opacity-60 sm:w-auto sm:px-8">
            {saving ? 'Saving...' : 'Save schedule'}
          </button>
        )}
      </form>
    </main>
  );
}
