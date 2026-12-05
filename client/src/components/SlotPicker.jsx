import { useEffect, useRef, useState } from 'react';
import api from '../api/client';
import { addDays, todayString } from '../utils/dates';

// Patients can pick today and the next 29 days (same rule as the API)
const DAYS_AHEAD = 30;

const statusLabel = { booked: 'Booked', past: 'Time has passed' };

function dayParts(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return {
    weekday: date.toLocaleDateString('en-GB', { weekday: 'short' }),
    day,
    month: date.toLocaleDateString('en-GB', { month: 'short' }),
  };
}

// Day buttons + slot buttons for one doctor (US-03).
// Calls onSelect({ date, time }) when a free slot is clicked, and onSelect(null) when the date changes.
export default function SlotPicker({ doctorId, selected, onSelect, id = 'slots', title = 'Choose a time' }) {
  const today = todayString();
  const lastDay = addDays(today, DAYS_AHEAD - 1);
  const days = Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i));

  const [date, setDate] = useState(today);
  const stripRef = useRef(null); // the row of day buttons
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

  function changeDate(value) {
    const next = value || today;
    if (next === date) return;
    setDate(next);
    // bring the chosen day into view in the sideways-scrolling row
    stripRef.current?.children[days.indexOf(next)]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    setSlots(null); // show "Loading slots..." until the new date's slots arrive
    onSelect(null);
  }

  const freeCount = slots ? slots.filter((slot) => slot.status === 'free').length : 0;

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="card scroll-mt-6 p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={`${id}-title`} className="text-2xl font-bold tracking-tight">{title}</h2>
        {slots && !error && slots.length > 0 && (
          <p className="text-sm text-ink-soft"><b className="text-ink">{freeCount}</b> free on this day</p>
        )}
      </div>

      {/* next 30 days as buttons, scrolls sideways on small screens */}
      <div ref={stripRef} role="group" aria-label="Day" className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-2">
        {days.map((d) => {
          const { weekday, day, month } = dayParts(d);
          const active = d === date;
          return (
            <button key={d} type="button" onClick={() => changeDate(d)} aria-pressed={active}
              aria-label={`${weekday} ${day} ${month}`}
              className={`flex min-w-[58px] flex-none flex-col items-center rounded-xl border-[1.5px] px-2 py-2 transition-colors duration-200 ${
                active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink'}`}>
              <span className={`text-xs ${active ? 'text-[#c9cfdb]' : 'text-muted'}`}>{d === today ? 'Today' : weekday}</span>
              <span className="font-mono text-lg font-semibold leading-tight">{day}</span>
              <span className={`text-[11px] ${active ? 'text-[#c9cfdb]' : 'text-muted'}`}>{month}</span>
            </button>
          );
        })}
      </div>

      <label className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
        Or type a date
        <input type="date" value={date} min={today} max={lastDay} onChange={(e) => changeDate(e.target.value)}
          className="rounded-[10px] border-[1.5px] border-line-strong bg-white px-3 py-2 text-ink focus:border-ink focus:outline-none" />
      </label>

      <div className="mt-5 border-t border-dashed border-line pt-5">
        {slots === null && (
          <div aria-busy="true" aria-label="Loading slots" className="grid grid-cols-3 gap-2 min-[400px]:grid-cols-4 sm:grid-cols-5 lg:grid-cols-6">
            {Array.from({ length: 12 }, (_, i) => <div key={i} className="skeleton h-11 rounded-[10px]" />)}
          </div>
        )}
        {error && <p role="alert" className="alert-error">{error}</p>}

        {slots && !error && (
          <>
            {message && <p className="animate-fade rounded-xl bg-stone px-4 py-3 text-ink-soft">{message}</p>}

            {slots.length > 0 && (
              <>
                <div key={date} className="grid animate-fade grid-cols-3 gap-2 min-[400px]:grid-cols-4 sm:grid-cols-5 lg:grid-cols-6">
                  {slots.map((slot) => {
                    const isFree = slot.status === 'free';
                    const isSelected = selected?.date === date && selected?.time === slot.time;
                    let style = 'border-ink bg-white text-ink hover:bg-stone';
                    if (isSelected) style = 'animate-pop border-marigold bg-marigold text-ink shadow-[0_6px_16px_-8px_rgba(244,181,40,0.9)]';
                    if (!isFree) style = 'cursor-not-allowed border-off bg-off text-off-ink line-through';

                    return (
                      <button key={slot.time} type="button" disabled={!isFree}
                        title={statusLabel[slot.status] || 'Free'}
                        aria-pressed={isSelected}
                        onClick={() => onSelect({ date, time: slot.time })}
                        className={`min-h-11 rounded-[10px] border-[1.5px] px-2 py-2 font-mono text-[15px] font-semibold transition-[color,background-color,border-color,transform] duration-150 enabled:active:scale-95 ${style}`}>
                        {slot.time}
                      </button>
                    );
                  })}
                </div>

                <ul aria-label="What the colours mean" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
                  <li className="flex items-center gap-2"><span aria-hidden="true" className="h-3.5 w-3.5 rounded border-[1.5px] border-ink bg-white" />Free</li>
                  <li className="flex items-center gap-2"><span aria-hidden="true" className="h-3.5 w-3.5 rounded bg-marigold" />Your pick</li>
                  <li className="flex items-center gap-2"><span aria-hidden="true" className="h-3.5 w-3.5 rounded bg-off" />Booked or passed</li>
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
