export default function ActiveBadge({ active }) {
  return active
    ? <span className="inline-flex items-center gap-1.5 rounded-full bg-juniper-tint px-2.5 py-1 text-xs font-semibold text-juniper"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-juniper" />Active</span>
    : <span className="inline-flex items-center gap-1.5 rounded-full bg-off px-2.5 py-1 text-xs font-semibold text-ink-soft"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-off-ink" />Inactive</span>;
}
