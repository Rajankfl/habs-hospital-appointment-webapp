const STATUS = {
  Booked: { label: 'Booked', style: 'bg-indigo-tint text-indigo-ink' },
  CheckedIn: { label: 'Checked in', style: 'bg-marigold-tint text-marigold-ink' },
  Completed: { label: 'Completed', style: 'bg-juniper-tint text-juniper' },
  Cancelled: { label: 'Cancelled', style: 'bg-off text-ink-soft' },
  NoShow: { label: 'No-show', style: 'bg-rhodo-tint text-rhodo-dark' },
};

export default function StatusBadge({ status }) {
  const { label, style } = STATUS[status] || { label: status, style: 'bg-off text-ink-soft' };
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${style}`}>{label}</span>;
}
