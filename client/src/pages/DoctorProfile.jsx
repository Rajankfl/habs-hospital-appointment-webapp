import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import api from '../api/client';
import DoctorPhoto from '../components/DoctorPhoto';
import SlotPicker from '../components/SlotPicker';
import { formatFee } from '../utils/format';
import { formatDate } from '../utils/dates';

export default function DoctorProfile() {
  const { id } = useParams();
  const { hash } = useLocation();
  const [doctor, setDoctor] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null); // { date, time } of the chosen free slot

  useEffect(() => {
    api.get(`/doctors/${id}`)
      .then((res) => setDoctor(res.data))
      .catch((err) => setError(err.response?.status === 404 ? 'Doctor not found' : 'Could not load this doctor'));
  }, [id]);

  // "See free times" on a doctor card links to #slots - scroll there once the page has loaded
  useEffect(() => {
    if (doctor && hash === '#slots') document.getElementById('slots')?.scrollIntoView();
  }, [doctor, hash]);

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="font-display text-2xl font-bold">{error}</p>
        <Link to="/doctors" className="btn btn-dark mt-6">Back to doctors</Link>
      </main>
    );
  }

  if (!doctor) return <p className="p-8 text-center text-ink-soft">Loading...</p>;

  const bookLink = selected && `/book/${doctor._id}?date=${selected.date}&time=${selected.time}`;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-32 pt-8 sm:px-6 lg:pb-16">
      <Link to="/doctors" className="text-sm font-semibold text-ink-soft hover:text-ink">← Back to doctors</Link>

      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <section className="card animate-rise p-5 sm:p-7">
            <div className="flex items-center gap-4 sm:gap-5">
              <DoctorPhoto name={doctor.user.name} photoUrl={doctor.photoUrl} department={doctor.department.name}
                size="h-16 w-16 rounded-2xl text-2xl sm:h-24 sm:w-24 sm:rounded-[22px] sm:text-3xl" />
              <div>
                <h1 className="text-[26px] font-bold leading-tight tracking-tight sm:text-4xl">{doctor.user.name}</h1>
                <p className="mt-0.5 text-ink-soft sm:text-lg">{doctor.specialty}</p>
                <span className="mt-2 inline-block rounded-full bg-stone px-3 py-1 text-sm font-semibold">{doctor.department.name}</span>
              </div>
            </div>

            <dl className="mt-6 grid gap-4 border-t border-dashed border-line pt-5 grid-cols-2 sm:grid-cols-3">
              <div className="col-span-2 sm:col-span-1">
                <dt className="eyebrow">Qualification</dt>
                <dd className="mt-1 font-semibold">{doctor.qualification || '—'}</dd>
              </div>
              <div>
                <dt className="eyebrow">Experience</dt>
                <dd className="mt-1 font-semibold">{doctor.experienceYears} years</dd>
              </div>
              <div>
                <dt className="eyebrow">Consultation fee</dt>
                <dd className="mt-1 font-mono font-semibold">{formatFee(doctor.fee)}</dd>
              </div>
            </dl>

            {doctor.bio && (
              <div className="mt-5">
                <h2 className="eyebrow font-sans">About</h2>
                <p className="mt-1.5 max-w-prose leading-relaxed text-ink-soft">{doctor.bio}</p>
              </div>
            )}
          </section>

          <SlotPicker doctorId={doctor._id} selected={selected} onSelect={setSelected} />
        </div>

        {/* "Your pick" panel beside the slots on big screens */}
        <aside aria-label="Your pick" aria-live="polite" style={{ animationDelay: '120ms' }} className="hidden animate-rise rounded-[20px] bg-ink p-6 text-white lg:sticky lg:top-6 lg:block">
          <p className="eyebrow text-[#c9cfdb]">Your pick</p>
          {selected ? (
            <>
              <div key={selected.date + selected.time} className="animate-rise">
                <p className="mt-3 font-mono text-5xl font-semibold tracking-[-0.06em]">{selected.time}</p>
                <p className="mt-1 text-[#e2e6ee]">{formatDate(selected.date)} · {doctor.user.name}</p>
              </div>
              <p className="mt-4 border-t border-dashed border-[#3a4766] pt-4 text-sm text-[#c9cfdb]">
                Fee <span className="font-mono text-white">{formatFee(doctor.fee)}</span>, paid at the hospital
              </p>
              <Link to={bookLink} className="btn btn-primary mt-5 w-full">Book this time</Link>
            </>
          ) : (
            <p className="mt-3 leading-relaxed text-[#c9cfdb]">Pick a free time on the left. You can check the details before you confirm.</p>
          )}
        </aside>
      </div>

      {/* bottom bar on phones and tablets */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white px-4 py-3 shadow-[0_-6px_20px_rgba(20,33,61,0.08)] lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <p className="min-w-0 text-sm text-ink-soft">
            {selected
              ? <span key={selected.date + selected.time} className="inline-block animate-rise"><b className="font-mono text-lg text-ink">{selected.time}</b> · {formatDate(selected.date)}</span>
              : 'Pick a free time'}
          </p>
          {selected
            ? <Link to={bookLink} className="btn btn-primary flex-none animate-pop">Book this time</Link>
            : <button type="button" disabled className="btn btn-dark flex-none">Book this time</button>}
        </div>
      </div>
    </main>
  );
}
