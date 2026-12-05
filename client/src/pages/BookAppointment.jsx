import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import api from '../api/client';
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
        <p className="text-slate-700">Please pick a time on the doctor's page first.</p>
        <Link to={`/doctors/${doctorId}`} className="mt-4 inline-block text-sky-700 underline">Choose a time</Link>
      </main>
    );
  }

  if (loadError) return <p className="p-8 text-center text-red-700">{loadError}</p>;
  if (!doctor) return <p className="p-8 text-center text-slate-500">Loading...</p>;

  if (booking) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <div className="rounded-lg border border-green-200 bg-green-50 p-6">
          <h1 className="text-2xl font-bold text-green-800">Appointment booked</h1>
          <p className="mt-1 text-slate-700">A confirmation email has been sent to you.</p>
          <p className="mt-4 text-sm text-slate-500">Booking reference</p>
          <p className="text-2xl font-mono font-semibold tracking-wide text-slate-900">{booking.reference}</p>
          <dl className="mt-4 space-y-1 text-slate-700">
            <div><dt className="inline font-medium">Doctor: </dt><dd className="inline">{booking.doctor.name} ({booking.doctor.department})</dd></div>
            <div><dt className="inline font-medium">When: </dt><dd className="inline">{formatDate(booking.date)} at {booking.startTime}</dd></div>
            <div><dt className="inline font-medium">Status: </dt><dd className="inline">{booking.status}</dd></div>
          </dl>
        </div>
        <Link to="/my-appointments" className="mt-6 inline-block text-sky-700 underline">Go to my appointments</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <Link to={`/doctors/${doctorId}`} className="text-sm text-sky-700 underline">← Choose another time</Link>
      <h1 className="mt-4 text-2xl font-bold text-sky-800">Confirm your appointment</h1>

      <dl className="mt-4 space-y-2 rounded-lg border border-slate-200 bg-white p-4 text-slate-700">
        <div><dt className="inline font-medium">Doctor: </dt><dd className="inline">{doctor.user.name}</dd></div>
        <div><dt className="inline font-medium">Department: </dt><dd className="inline">{doctor.department.name}</dd></div>
        <div><dt className="inline font-medium">When: </dt><dd className="inline">{formatDate(date)} at {time}</dd></div>
        <div><dt className="inline font-medium">Fee: </dt><dd className="inline">{formatFee(doctor.fee)}</dd></div>
      </dl>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Reason for visit</span>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={500}
            placeholder="e.g. Chest pain for two days"
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2 focus:border-sky-600 focus:outline-none" />
        </label>

        {error && (
          <div className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            <p>{error}</p>
            {slotTaken && (
              <Link to={`/doctors/${doctorId}`} className="mt-1 inline-block font-medium underline">
                Pick another time
              </Link>
            )}
          </div>
        )}

        <button type="submit" disabled={saving || slotTaken}
          className="w-full rounded bg-sky-700 py-3 text-white hover:bg-sky-800 disabled:opacity-60">
          {saving ? 'Booking...' : 'Confirm booking'}
        </button>
      </form>
    </main>
  );
}
