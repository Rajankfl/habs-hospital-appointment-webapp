import { useEffect, useState } from 'react';
import api from '../api/client';
import { formatDate } from '../utils/dates';

const TYPES = ['Confirmation', 'Reminder', 'Cancelled', 'Moved'];

function formatSentAt(value) {
  return new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

// Email log for staff (US-08): every email the system sent or failed to send
export default function Notifications() {
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/notifications', { params: { type: type || undefined, status: status || undefined } })
      .then((res) => { setList(res.data); setError(''); })
      .catch((err) => setError(err.response?.data?.message || 'Could not load the email log'));
  }, [type, status]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold text-sky-800">Email log</h1>
      <p className="mt-1 text-slate-600">Confirmations, reminders and change notices sent to patients (latest 200).</p>

      <div className="mt-4 flex flex-wrap gap-3">
        <label className="text-sm text-slate-600">
          Type
          <select value={type} onChange={(e) => setType(e.target.value)} className="ml-2 rounded border border-slate-300 px-2 py-1.5">
            <option value="">All</option>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="text-sm text-slate-600">
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="ml-2 rounded border border-slate-300 px-2 py-1.5">
            <option value="">All</option>
            <option>Sent</option>
            <option>Failed</option>
          </select>
        </label>
      </div>

      {error && <p className="mt-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {!list && !error && <p className="mt-6 text-slate-500">Loading...</p>}
      {list && list.length === 0 && <p className="mt-6 text-slate-600">No emails yet</p>}

      {list && list.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3 py-2 font-medium">Sent at</th>
                <th className="px-3 py-2 font-medium">Type</th>
                <th className="px-3 py-2 font-medium">To</th>
                <th className="px-3 py-2 font-medium">Appointment</th>
                <th className="px-3 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((n) => (
                <tr key={n._id}>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-700">{formatSentAt(n.sentAt)}</td>
                  <td className="px-3 py-2 text-slate-700">{n.type}</td>
                  <td className="px-3 py-2 text-slate-700">{n.to}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                    {n.appointment ? `${n.appointment.reference} · ${formatDate(n.appointment.date)} ${n.appointment.startTime}` : '—'}
                  </td>
                  <td className="px-3 py-2">
                    <span title={n.error || ''}
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${n.status === 'Sent' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {n.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
