import { useEffect, useState } from 'react';
import api from '../../api/client';
import { stagger } from '../../utils/motion';

const ACTION_STYLE = {
  Created: 'bg-juniper-tint text-juniper',
  Updated: 'bg-indigo-tint text-indigo-ink',
  Deactivated: 'bg-rhodo-tint text-rhodo-dark',
  Activated: 'bg-marigold-tint text-marigold-ink',
};

function formatWhen(value) {
  return new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

// Admin: the audit log of every change made in the admin panel (US-09)
export default function AdminActivity() {
  const [logs, setLogs] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/audit-logs')
      .then((res) => setLogs(res.data))
      .catch(() => setError('Could not load the activity log'));
  }, []);

  return (
    <>
      <h1 className="page-title">Activity log</h1>
      <p className="mt-2 text-[17px] text-ink-soft">Every change made in the admin panel, newest first (latest 50).</p>

      {error && <p role="alert" className="alert-error mt-5">{error}</p>}

      {!logs && !error && (
        <div aria-busy="true" aria-label="Loading activity" className="mt-6 space-y-2">
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
        </div>
      )}

      {logs && logs.length === 0 && (
        <div className="mt-6 animate-rise rounded-2xl border-2 border-dashed border-line-strong px-6 py-12 text-center">
          <p className="font-display text-xl font-bold">No changes yet</p>
          <p className="mt-1 text-ink-soft">Adding, editing or deactivating anything shows up here.</p>
        </div>
      )}

      {logs && logs.length > 0 && (
        <ol className="card mt-6 divide-y divide-line">
          {logs.map((log, i) => (
            <li key={log._id} style={stagger(i, 30)} className="flex animate-rise flex-wrap items-center gap-x-4 gap-y-1.5 px-5 py-4">
              <span className={`w-[92px] rounded-full px-2.5 py-1 text-center text-xs font-semibold ${ACTION_STYLE[log.action]}`}>{log.action}</span>
              <p className="min-w-0 flex-1">
                <span className="text-ink-soft">{log.entity}</span> <b>{log.details}</b>
              </p>
              <p className="text-sm text-ink-soft">by {log.user?.name || 'unknown'}</p>
              <p className="w-full font-mono text-xs text-muted sm:w-auto">{formatWhen(log.at)}</p>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
