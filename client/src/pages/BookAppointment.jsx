import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import api from '../api/client';
import DoctorPhoto from '../components/DoctorPhoto';
import Token from '../components/Token';
import { formatFee } from '../utils/format';
import { formatDate } from '../utils/dates';

// Confirm page for a slot picked on the doctor profile (US-04).
// URL: /book/:doctorId?date=YYYY-MM-DD&time=HH:mm
export default function BookAppointment() {
  const { doctorId } = useParams();
  const [searchParams] = useSearchParams();
  const date = searchParams.get('date');
  const time = searchParams.get('time');

  const [doctor, setDoctor] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [slotTaken, setSlotTaken] = useState(false);
  const [saving, setSaving] = useState(false);
  const [booking, setBooking] = useState(null); // the saved appointment

  useEffect(() => {
    api.get(`/doctors/${doctorId}`)
      .then((res) => setDoctor(res.data))
      .catch(() => setLoadError('Could not load this doctor'));
  }, [doctorId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!reason.trim()) return setError('Please enter a reason for the visit');

    setSaving(true);
    try {
      const res = await api.post('/appointments', { doctorId, date, startTime: time, reason: reason.trim() });
      setBooking(res.data);
    } catch (err) {
      const message = err.response?.data?.message || 'Could not book, please try again';
      setSlotTaken(message === 'Slot just taken');
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  if (!date || !time) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="font-display text-2xl font-bold">Please pick a time on the doctor's page first.</p>
        <Link to={`/doctors/${doctorId}#slots`} className="btn btn-dark mt-6">Choose a time</Link>
      </main>
    );
  }

  if (loadError) return <main className="mx-auto max-w-xl px-4 py-16"><p role="alert" className="alert-error">{loadError}</p></main>;
  if (!doctor) return <p className="p-8 text-center text-ink-soft">Loading...</p>;

  if (booking) {
    return (
      <main className="mx-auto max-w-xl px-4 pb-16 pt-10 sm:pt-14">
        <p className="inline-flex animate-pop items-center gap-2 rounded-full bg-juniper-tint px-3 py-1.5 text-sm font-semibold text-juniper">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 8.5 3 3 7-7" /></svg>
          Appointment booked
        </p>
        <h1 style={{ animationDelay: '80ms' }} className="page-title mt-4 animate-rise">You're all set.</h1>
        <p style={{ animationDelay: '140ms' }} className="mt-2 animate-rise text-[17px] text-ink-soft">A confirmation email is on its way. Show this token at the front desk.</p>

        <div style={{ animationDelay: '250ms' }} className="mt-8 animate-print">
          <Token reference={booking.reference} doctorName={booking.doctor.name} subtitle={booking.doctor.department}
            dateLabel={formatDate(booking.date)} time={booking.startTime} status={booking.status}>
            <p className="mt-5 border-t border-dashed border-line pt-4 text-sm text-ink-soft">
              Plans changed? You can reschedule or cancel up to 2 hours before.
            </p>
          </Token>
        </div>

        <div style={{ animationDelay: '600ms' }} className="mt-8 flex animate-fade flex-wrap gap-3">
          <Link to="/my-appointments" className="btn btn-dark">Go to my appointments</Link>
          <Link to="/doctors" className="btn btn-outline">Find another doctor</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl px-4 pb-16 pt-8">
      <Link to={`/doctors/${doctorId}#slots`} className="text-sm font-semibold text-ink-soft hover:text-ink">← Choose another time</Link>
      <h1 className="page-title mt-4">Confirm your appointment</h1>
      <p className="mt-2 text-[17px] text-ink-soft">Check the details, tell the doctor why you're coming, and confirm.</p>

      <section aria-label="Appointment details" className="card mt-7 animate-rise overflow-hidden">
        <div className="flex items-center gap-4 p-5">
          <DoctorPhoto name={doctor.user.name} photoUrl={doctor.photoUrl} department={doctor.department.name}
            size="h-14 w-14 rounded-xl text-xl" />
          <div>
            <p className="font-display text-xl font-bold">{doctor.user.name}</p>
            <p className="text-ink-soft">{doctor.specialty} · {doctor.department.name}</p>
          </div>
        </div>
        <dl className="grid grid-cols-3 border-t border-dashed border-line bg-stone/60">
          <div className="p-4">
            <dt className="eyebrow">Date</dt>
            <dd className="mt-1 font-semibold">{formatDate(date)}</dd>
          </div>
          <div className="border-l border-line p-4">
            <dt className="eyebrow">Time</dt>
            <dd className="mt-1 font-mono text-xl font-semibold leading-tight">{time}</dd>
          </div>
          <div className="border-l border-line p-4">
            <dt className="eyebrow">Fee</dt>
            <dd className="mt-1 font-mono font-semibold">{formatFee(doctor.fee)}</dd>
          </div>
        </dl>
      </section>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <label className="label">
          Reason for visit
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={500}
            placeholder="e.g. Chest pain for two days" className="input resize-y" />
          <span className="mt-1 block text-right text-xs font-normal text-muted">{reason.length}/500</span>
        </label>

        {error && (
          <div role="alert" className={`alert-error ${slotTaken ? 'animate-shake' : ''}`}>
            <p className="font-semibold">{error}</p>
            {slotTaken && (
              <>
                <p className="mt-0.5">Someone booked this time a moment before you.</p>
                <Link to={`/doctors/${doctorId}#slots`} className="mt-1 inline-block font-semibold underline">
                  Pick another time
                </Link>
              </>
            )}
          </div>
        )}

        <button type="submit" disabled={saving || slotTaken} className="btn btn-primary w-full py-4 text-[17px]">
          {saving ? 'Booking...' : 'Confirm booking'}
        </button>
        <p className="text-center text-sm text-muted">Pay the fee at the hospital on the day.</p>
      </form>
    </main>
  );
}
