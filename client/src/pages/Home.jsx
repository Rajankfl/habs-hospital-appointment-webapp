import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export default function Home() {
  const [status, setStatus] = useState('checking...');

  useEffect(() => {
    api.get('/health')
      .then((res) => setStatus(`API ${res.data.status}, database ${res.data.db}`))
      .catch(() => setStatus('API not reachable'));
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-3xl font-bold text-sky-800">Hospital Appointment Booking System</h1>
      <p className="mt-4 text-slate-600">Find a doctor, pick a free time and book your appointment online.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/doctors" className="rounded bg-sky-700 px-5 py-2 text-white hover:bg-sky-800">Find a doctor</Link>
        <Link to="/login" className="rounded border border-sky-700 px-5 py-2 text-sky-700 hover:bg-sky-50">Log in</Link>
      </div>
      <p className="mt-10 text-xs text-slate-400">{status}</p>
    </main>
  );
}
