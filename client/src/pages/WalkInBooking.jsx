import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import SlotPicker from '../components/SlotPicker';
import Token from '../components/Token';
import { formatDate } from '../utils/dates';
import { formatFee } from '../utils/format';

const EMPTY_PATIENT = { name: '', phone: '', email: '' };

function Step({ number, title, done, children }) {
  return (
    <section aria-label={title} className="card animate-rise p-5 sm:p-6">
      <h2 className="flex items-center gap-3 text-xl font-bold tracking-tight">
        <span className={`flex h-8 w-8 flex-none items-center justify-center rounded-full font-mono text-sm ${done ? 'bg-juniper text-white' : 'bg-ink text-white'}`}>
          {done ? '✓' : number}
        </span>
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

// Front desk booking for a walk-in patient (US-10):
// 1. find the patient by phone or name, or add a basic record
// 2. choose a doctor and a free slot
// 3. confirm -> booking reference (bookedBy = the receptionist)
export default function WalkInBooking() {
  // step 1 - patient
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null); // null = not searched yet
  const [searching, setSearching] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [newPatient, setNewPatient] = useState(EMPTY_PATIENT);
  const [patient, setPatient] = useState(null);

  // step 2 - doctor and slot
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [slot, setSlot] = useState(null); // { date, time }
  const [pickerKey, setPickerKey] = useState(0); // changed to reload the slots after "Slot just taken"

  // step 3 - confirm
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    api.get('/doctors').then((res) => setDoctors(res.data)).catch(() => setError('Could not load the doctors'));
  }, []);

  async function searchPatients(e) {
    e.preventDefault();
    setError('');
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await api.get('/patients', { params: { q: query.trim() } });
      setResults(res.data);
      // nobody found: open the new patient form with what was typed
      if (res.data.length === 0) {
        const isPhone = /^[+0-9\s-]+$/.test(query.trim());
        setNewPatient({ ...EMPTY_PATIENT, [isPhone ? 'phone' : 'name']: query.trim() });
        setShowNew(true);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not search, please try again');
    } finally {
      setSearching(false);
    }
  }

  async function createPatient(e) {
    e.preventDefault();
    setError('');
    if (!newPatient.name.trim() || !newPatient.phone.trim()) return setError('Please enter the patient\'s name and phone');
    setSaving(true);
    try {
      const res = await api.post('/patients', {
        name: newPatient.name.trim(),
        phone: newPatient.phone.trim(),
        email: newPatient.email.trim(),
      });
      setPatient(res.data);
      setShowNew(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add the patient, please try again');
    } finally {
      setSaving(false);
    }
  }

  function changeDoctor(id) {
    setDoctorId(id);
    setSlot(null);
  }

  async function book(e) {
    e.preventDefault();
    setError('');
    if (!reason.trim()) return setError('Please enter a reason for the visit');
    setSaving(true);
    try {
      const res = await api.post('/appointments', {
        patientId: patient._id, doctorId, date: slot.date, startTime: slot.time, reason: reason.trim(),
      });
      setBooking(res.data);
    } catch (err) {
      const message = err.response?.data?.message || 'Could not book, please try again';
      setError(message);
      if (message === 'Slot just taken') {
        setSlot(null);
        setPickerKey((k) => k + 1);
      }
    } finally {
      setSaving(false);
    }
  }

  function startAgain() {
    setQuery('');
    setResults(null);
    setShowNew(false);
    setNewPatient(EMPTY_PATIENT);
    setPatient(null);
    setDoctorId('');
    setSlot(null);
    setReason('');
    setError('');
    setBooking(null);
  }

  if (booking) {
    return (
      <main className="mx-auto max-w-xl px-4 pb-16 pt-10 sm:pt-14">
        <p className="inline-flex animate-pop items-center gap-2 rounded-full bg-juniper-tint px-3 py-1.5 text-sm font-semibold text-juniper">
          ✓ Appointment booked
        </p>
        <h1 className="page-title mt-4 animate-rise">Booked for {booking.patient.name}</h1>
        <p className="mt-2 text-[17px] text-ink-soft">Give the patient this reference.</p>
        <div className="mt-8 animate-print">
          <Token reference={booking.reference} doctorName={booking.doctor.name} subtitle={booking.doctor.department}
            dateLabel={formatDate(booking.date)} time={booking.startTime} status={booking.status} />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/front-desk" className="btn btn-dark">Back to today's check-in</Link>
          <button type="button" onClick={startAgain} className="btn btn-outline">Book another walk-in</button>
        </div>
      </main>
    );
  }

  const doctor = doctors.find((d) => d._id === doctorId);
  const selectClass = 'mt-1.5 block w-full rounded-[10px] border-[1.5px] border-line-strong bg-white px-3 py-3 font-normal text-ink focus:border-ink focus:outline-none';

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 pb-16 pt-8 sm:px-6">
      <div>
        <Link to="/front-desk" className="text-sm font-semibold text-ink-soft hover:text-ink">← Today's check-in</Link>
        <h1 className="page-title mt-4">Book a walk-in</h1>
        <p className="mt-2 text-[17px] text-ink-soft">Find the patient, pick a doctor and a free time, then confirm.</p>
      </div>

      <Step number="1" title="Patient" done={!!patient}>
        {patient ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-stone px-4 py-3">
            <div>
              <p className="font-semibold">{patient.name}</p>
              <p className="font-mono text-sm text-ink-soft">{patient.phone}{patient.email ? ` · ${patient.email}` : ''}</p>
            </div>
            <button type="button" onClick={() => setPatient(null)} className="text-sm font-semibold underline">Change</button>
          </div>
        ) : (
          <>
            <form onSubmit={searchPatients} className="flex gap-2">
              <label className="sr-only" htmlFor="patient-search">Phone or name</label>
              <input id="patient-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Phone or name" className="input mt-0 min-w-0 flex-1" autoFocus />
              <button type="submit" disabled={searching} className="btn btn-dark flex-none">{searching ? 'Searching...' : 'Search'}</button>
            </form>

            {results && results.length > 0 && (
              <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
                {results.map((p) => (
                  <li key={p._id}>
                    <button type="button" onClick={() => setPatient(p)}
                      className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-stone">
                      <span className="font-semibold">{p.name}</span>
                      <span className="font-mono text-sm text-ink-soft">{p.phone}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {results && results.length === 0 && <p className="mt-4 text-ink-soft">No patient found. Add them below.</p>}

            {showNew ? (
              <form onSubmit={createPatient} className="mt-5 grid gap-4 border-t border-dashed border-line pt-5 sm:grid-cols-2" noValidate>
                <p className="font-semibold sm:col-span-2">New patient</p>
                <label className="label">
                  Full name
                  <input value={newPatient.name} onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })} className="input" />
                </label>
                <label className="label">
                  Phone
                  <input type="tel" value={newPatient.phone} onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })} className="input" />
                </label>
                <label className="label sm:col-span-2">
                  Email <span className="font-normal text-muted">(optional, for the confirmation and reminder emails)</span>
                  <input type="email" value={newPatient.email} onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })} className="input" />
                </label>
                <div className="flex gap-2 sm:col-span-2">
                  <button type="submit" disabled={saving} className="btn btn-dark">{saving ? 'Adding...' : 'Add patient'}</button>
                  <button type="button" onClick={() => setShowNew(false)} className="btn btn-outline">Cancel</button>
                </div>
              </form>
            ) : (
              <button type="button" onClick={() => setShowNew(true)} className="mt-4 text-sm font-semibold underline">
                + Add a new patient
              </button>
            )}
          </>
        )}
      </Step>

      {patient && (
        <Step number="2" title="Doctor and time" done={!!slot}>
          <label className="label">
            Doctor
            <select value={doctorId} onChange={(e) => changeDoctor(e.target.value)} className={selectClass}>
              <option value="">Choose a doctor</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>{d.user.name} – {d.specialty} ({d.department.name})</option>
              ))}
            </select>
          </label>
          {doctor && <p className="mt-2 text-sm text-ink-soft">Fee {formatFee(doctor.fee)}, paid at the hospital.</p>}
        </Step>
      )}

      {patient && doctorId && (
        <SlotPicker key={`${doctorId}-${pickerKey}`} doctorId={doctorId} selected={slot} onSelect={setSlot} />
      )}

      {error && <p role="alert" className="alert-error">{error}</p>}

      {patient && slot && (
        <Step number="3" title="Confirm">
          <form onSubmit={book} className="space-y-4" noValidate>
            <p className="rounded-xl bg-stone px-4 py-3">
              <b>{patient.name}</b> with <b>{doctor?.user.name}</b> on <b>{formatDate(slot.date)}</b> at <b className="font-mono">{slot.time}</b>
            </p>
            <label className="label">
              Reason for visit
              <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} maxLength={500}
                placeholder="e.g. Fever since yesterday" className="input resize-y" />
            </label>
            <button type="submit" disabled={saving} className="btn btn-primary w-full py-4 text-[17px]">
              {saving ? 'Booking...' : 'Confirm booking'}
            </button>
          </form>
        </Step>
      )}
    </main>
  );
}
