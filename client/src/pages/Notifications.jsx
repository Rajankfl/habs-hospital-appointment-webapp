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

  const selectClass = 'mt-1.5 block rounded-[10px] border-[1.5px] border-line-strong bg-white px-3 py-2.5 font-normal text-ink focus:border-ink focus:outline-none';

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-12">
      <h1 className="page-title">Email log</h1>
      <p className="mt-2 text-[17px] text-ink-soft">Confirmations, reminders and change notices sent to patients (latest 200).</p>

      <div className="mt-7 flex flex-wrap items-end gap-4">
        <label className="label">
          Type
          <select value={type} onChange={(e) => setType(e.target.value)} className={selectClass}>
            <option value="">All types</option>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="label">
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
            <option value="">Sent and failed</option>
            <option>Sent</option>
            <option>Failed</option>
          </select>
        </label>
        {list && <p className="pb-2.5 text-sm text-ink-soft"><b className="text-ink">{list.length}</b> emails</p>}
      </div>

      {error && <p role="alert" className="alert-error mt-5">{error}</p>}
      {!list && !error && <p className="mt-6 text-ink-soft">Loading...</p>}
      {list && list.length === 0 && (
        <div className="mt-6 animate-rise rounded-2xl border-2 border-dashed border-line-strong px-6 py-12 text-center">
          <p className="font-display text-xl font-bold">No emails yet</p>
          <p className="mt-1 text-ink-soft">Emails appear here when appointments are booked, moved or cancelled.</p>
        </div>
      )}

      {list && list.length > 0 && (
        <div className="card mt-5 animate-rise overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-stone/60">
              <tr>
                {['Sent at', 'Type', 'To', 'Appointment', 'Status'].map((h) => (
                  <th key={h} scope="col" className="eyebrow px-4 py-3 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((n) => (
                <tr key={n._id} className="transition-colors hover:bg-stone/50">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[13px] text-ink-soft">{formatSentAt(n.sentAt)}</td>
                  <td className="px-4 py-3 font-semibold">{n.type}</td>
                  <td className="px-4 py-3 text-ink-soft">{n.to}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {n.appointment
                      ? <><span className="font-mono text-[13px]">{n.appointment.reference}</span> <span className="text-ink-soft">· {formatDate(n.appointment.date)} {n.appointment.startTime}</span></>
                      : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span title={n.error || ''}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${n.status === 'Sent' ? 'bg-juniper-tint text-juniper' : 'bg-rhodo-tint text-rhodo-dark'}`}>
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
