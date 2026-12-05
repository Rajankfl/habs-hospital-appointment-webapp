import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../hooks/useAuth';
import Token from '../components/Token';
import { stagger } from '../utils/motion';

const TINTS = ['bg-rhodo-tint', 'bg-marigold-tint', 'bg-indigo-tint', 'bg-juniper-tint'];

const STEPS = [
  ['Find your doctor', 'Filter by department, specialty or name and compare fee, experience and qualifications.'],
  ['Pick a free time', 'Only real free slots are shown. If someone takes it first, we tell you straight away.'],
  ['Get your token', 'Your reference number arrives by email, with a reminder 24 hours before the visit.'],
];

export default function Home() {
  const { user } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [status, setStatus] = useState('checking...');

  useEffect(() => {
    api.get('/departments').then((res) => setDepartments(res.data)).catch(() => {});
    api.get('/health')
      .then((res) => setStatus(`API ${res.data.status}, database ${res.data.db}`))
      .catch(() => setStatus('API not reachable'));
  }, []);

  return (
    <>
      <main>
        <section className="mx-auto flex max-w-6xl flex-wrap items-center gap-14 px-4 pb-14 pt-12 sm:px-6 sm:pt-[72px]">
          <div className="min-w-0 flex-[1_1_480px]">
            <p className="mb-5 inline-flex animate-rise items-center gap-2 rounded-full bg-rhodo-tint px-3 py-1.5 text-sm font-semibold text-rhodo-dark">
              <span aria-hidden="true" className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rhodo opacity-50" />
                <span className="relative h-2 w-2 rounded-full bg-rhodo" />
              </span>
              Booking open for the next 30 days
            </p>
            <h1 style={stagger(1, 70)} className="animate-rise text-[44px] font-bold leading-[1.02] tracking-[-0.035em] sm:text-[64px]">
              See the right doctor, at a time that suits you.
            </h1>
            <p style={stagger(2, 70)} className="mt-6 max-w-[520px] animate-rise text-lg leading-relaxed text-ink-soft sm:text-[19px]">
              Pick a department, choose a free slot and get your appointment token by email. No queue at the front desk, no phone calls.
            </p>
            <div style={stagger(3, 70)} className="mt-8 flex animate-rise flex-wrap gap-3">
              <Link to="/doctors" className="group btn btn-primary px-6 py-4 text-[17px]">
                Find a doctor
                <svg aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9h12m-5-5 5 5-5 5" /></svg>
              </Link>
              {!user && (
                <Link to="/login" className="btn border-[1.5px] border-ink px-6 py-4 text-[17px] text-ink hover:bg-white">I already have an account</Link>
              )}
            </div>
          </div>

          <div className="flex min-w-0 flex-[1_1_340px] justify-center">
            <div className="w-full max-w-[400px] animate-settle">
              <Token reference="HABS-20261208-0012" doctorName="Dr. Anita Sharma" subtitle="Cardiology"
                dateLabel="Tue, 8 Dec" time="09:20" />
            </div>
          </div>
        </section>

        {departments.length > 0 && (
          <section aria-labelledby="dept-title" className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="dept-title" className="text-[32px] font-bold tracking-tight">Departments</h2>
              <Link to="/doctors" className="font-semibold text-rhodo hover:text-rhodo-dark">See all doctors →</Link>
            </div>
            <div className="mt-6 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(240px,1fr))]">
              {departments.map((d, i) => (
                <Link key={d._id} to={`/doctors?department=${d._id}`} style={stagger(i)}
                  className="card card-lift flex animate-rise flex-col gap-3.5 p-6 hover:border-ink">
                  <span aria-hidden="true" className={`flex h-12 w-12 items-center justify-center rounded-xl font-mono text-[15px] font-semibold ${TINTS[i % TINTS.length]}`}>
                    {d.name.slice(0, 3).toUpperCase()}
                  </span>
                  <span className="font-display text-[21px] font-bold">{d.name}</span>
                  <span className="text-[15px] leading-normal text-ink-soft">{d.description}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="how-title" className="bg-ink text-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 id="how-title" className="text-[32px] font-bold leading-tight tracking-tight">Three steps, about a minute</h2>
            <ol className="mt-8 grid gap-8 [grid-template-columns:repeat(auto-fit,minmax(260px,1fr))]">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="border-t-2 border-marigold pt-5">
                  <span className="font-mono text-sm text-marigold">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mb-2 mt-2 font-sans text-[21px] font-semibold">{title}</h3>
                  <p className="leading-relaxed text-[#c9cfdb]">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-marigold-tint px-7 py-6">
            <div className="flex items-start gap-4 sm:items-center">
              <svg aria-hidden="true" className="mt-0.5 flex-none sm:mt-0" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="14" cy="14" r="11" /><path d="M14 8v6l4 3" /></svg>
              <p className="text-[17px]"><b>Plans changed?</b> Reschedule or cancel online up to 2 hours before your appointment.</p>
            </div>
            <Link to="/my-appointments" className="font-semibold underline underline-offset-4">Go to my appointments</Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-6 text-sm text-muted sm:px-6">
          <span>HABS – Hospital Appointment Booking System</span>
          <span>Emergency? Go straight to the emergency department.</span>
          <span className="w-full text-xs">{status}</span>
        </div>
      </footer>
    </>
  );
}
