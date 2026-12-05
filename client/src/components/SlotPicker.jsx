import { useEffect, useState } from 'react';
import api from '../api/client';
import { addDays, todayString } from '../utils/dates';

// Patients can pick today and the next 29 days (same rule as the API)
const DAYS_AHEAD = 30;

const statusLabel = { booked: 'Booked', past: 'Time has passed' };

// Date picker + slot buttons for one doctor (US-03).
// Calls onSelect({ date, time }) when a free slot is clicked, and onSelect(null) when the date changes.
export default function SlotPicker({ doctorId, selected, onSelect }) {
  const today = todayString();
  const lastDay = addDays(today, DAYS_AHEAD - 1);

  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState(null); // null = still loading
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false; // skip old answers if the date changes again quickly

    api.get(`/doctors/${doctorId}/slots`, { params: { date } })
      .then((res) => {
        if (ignore) return;
        setSlots(res.data.slots);
        setMessage(res.data.message);
        setError('');
      })
      .catch((err) => {
        if (ignore) return;
        setSlots([]);
        setError(err.response?.data?.message || 'Could not load free slots, please try again');
      });

    return () => { ignore = true; };
  }, [doctorId, date]);

  function changeDate(e) {
    setDate(e.target.value || today);
    setSlots(null); // show "Loading slots..." until the new date's slots arrive
    onSelect(null);
  }

  return (
    <section className="mt-8">
      <h2 className="font-semibold text-slate-900">Choose a time</h2>

      <label className="mt-2 block text-sm text-slate-600">
        Date
        <input type="date" value={date} min={today} max={lastDay} onChange={changeDate}
          className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 focus:border-sky-600 focus:outline-none sm:w-60" />
      </label>

      {slots === null && <p className="mt-4 text-slate-500">Loading slots...</p>}
      {error && <p className="mt-4 text-red-700">{error}</p>}

      {slots && !error && (
        <>
          {message && <p className="mt-4 text-slate-700">{message}</p>}

          {slots.length > 0 && (
            <>
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {slots.map((slot) => {
                  const isFree = slot.status === 'free';
                  const isSelected = selected?.date === date && selected?.time === slot.time;
                  let style = 'border-sky-600 text-sky-700 hover:bg-sky-50';
                  if (isSelected) style = 'border-sky-700 bg-sky-700 text-white';
                  if (!isFree) style = 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through';

                  return (
                    <button key={slot.time} type="button" disabled={!isFree}
                      title={statusLabel[slot.status] || 'Free'}
                      aria-pressed={isSelected}
                      onClick={() => onSelect({ date, time: slot.time })}
                      className={`rounded border px-2 py-2 text-sm font-medium ${style}`}>
                      {slot.time}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-slate-500">Greyed-out times are booked or have already passed.</p>
            </>
          )}
        </>
      )}
    </section>
  );
}
