const STATUS = {
  Booked: { label: 'Booked', style: 'bg-sky-100 text-sky-800' },
  CheckedIn: { label: 'Checked in', style: 'bg-amber-100 text-amber-800' },
  Completed: { label: 'Completed', style: 'bg-green-100 text-green-800' },
  Cancelled: { label: 'Cancelled', style: 'bg-slate-200 text-slate-700' },
  NoShow: { label: 'No-show', style: 'bg-red-100 text-red-800' },
};

export default function StatusBadge({ status }) {
  const { label, style } = STATUS[status] || { label: status, style: 'bg-slate-100 text-slate-700' };
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>{label}</span>;
}
