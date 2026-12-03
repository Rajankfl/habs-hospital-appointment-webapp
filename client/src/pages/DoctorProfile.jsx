import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client';
import DoctorPhoto from '../components/DoctorPhoto';
import SlotPicker from '../components/SlotPicker';
import { formatFee } from '../utils/format';
import { formatDate } from '../utils/dates';

export default function DoctorProfile() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null); // { date, time } of the chosen free slot

  useEffect(() => {
    api.get(`/doctors/${id}`)
      .then((res) => setDoctor(res.data))
      .catch((err) => setError(err.response?.status === 404 ? 'Doctor not found' : 'Could not load this doctor'));
  }, [id]);

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-lg font-medium text-slate-700">{error}</p>
        <Link to="/doctors" className="mt-4 inline-block text-sky-700 underline">Back to doctors</Link>
      </main>
    );
  }

  if (!doctor) return <p className="p-8 text-center text-slate-500">Loading...</p>;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/doctors" className="text-sm text-sky-700 underline">← Back to doctors</Link>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
        <DoctorPhoto name={doctor.user.name} photoUrl={doctor.photoUrl} size="h-24 w-24 text-2xl" />
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{doctor.user.name}</h1>
          <p className="text-slate-600">{doctor.specialty} · {doctor.department.name}</p>
        </div>
      </div>

      <dl className="mt-6 grid gap-4 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <div>
          <dt className="text-sm text-slate-500">Qualification</dt>
          <dd className="font-medium text-slate-900">{doctor.qualification || '—'}</dd>
        </div>
        <div>
          <dt className="text-sm text-slate-500">Experience</dt>
          <dd className="font-medium text-slate-900">{doctor.experienceYears} years</dd>
        </div>
        <div>
          <dt className="text-sm text-slate-500">Consultation fee</dt>
          <dd className="font-medium text-slate-900">{formatFee(doctor.fee)}</dd>
        </div>
      </dl>

      {doctor.bio && (
        <section className="mt-6">
          <h2 className="font-semibold text-slate-900">About</h2>
          <p className="mt-1 text-slate-700">{doctor.bio}</p>
        </section>
      )}

      <SlotPicker doctorId={doctor._id} selected={selected} onSelect={setSelected} />

      {selected ? (
        <Link to={`/book/${doctor._id}?date=${selected.date}&time=${selected.time}`}
          className="mt-6 inline-block w-full rounded bg-sky-700 px-6 py-3 text-center text-white hover:bg-sky-800 sm:w-auto">
          Book {selected.time} on {formatDate(selected.date)}
        </Link>
      ) : (
        <button type="button" disabled
          className="mt-6 w-full cursor-not-allowed rounded bg-slate-300 px-6 py-3 text-white sm:w-auto">
          Pick a free time to book
        </button>
      )}
    </main>
  );
}
