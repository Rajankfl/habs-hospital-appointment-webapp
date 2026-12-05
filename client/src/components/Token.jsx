import StatusBadge from './StatusBadge';

// An appointment shown as a printed hospital token with a torn edge.
// Used on the home page (example) and after booking (the real one).
export default function Token({ reference, doctorName, subtitle, dateLabel, time, status = 'Booked', children }) {
  // HABS-20261208-0012 -> 'HABS-20261208-' + '0012'
  const cut = reference.lastIndexOf('-') + 1;

  return (
    <div className="text-left">
      <div className="rounded-t-[20px] border border-b-0 border-line bg-white px-6 pb-5 pt-6 sm:px-7">
        <div className="flex items-center justify-between gap-3">
          <span className="eyebrow font-semibold">Appointment token</span>
          <StatusBadge status={status} />
        </div>
        <p className="mt-4 font-mono text-[15px] text-ink-soft">
          {reference.slice(0, cut)}<b className="text-3xl font-semibold text-ink">{reference.slice(cut)}</b>
        </p>
      </div>

      {/* the torn edge: two half circles cut out of the sides and a dashed line */}
      <div aria-hidden="true" className="relative h-7 border-x border-line bg-white
        [background:radial-gradient(circle_at_0_50%,var(--color-stone)_13px,transparent_14px),radial-gradient(circle_at_100%_50%,var(--color-stone)_13px,transparent_14px),white]">
        <div className="absolute inset-x-6 top-[13px] border-t-2 border-dashed border-line" />
      </div>

      <div className="rounded-b-[20px] border border-t-0 border-line bg-white px-6 pb-7 pt-4 sm:px-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[15px] text-ink-soft">{dateLabel}</p>
            <p className="mt-0.5 font-mono text-5xl font-semibold leading-none tracking-[-0.06em] sm:text-[56px]">{time}</p>
          </div>
          <div className="sm:text-right">
            <p className="font-display text-lg font-bold">{doctorName}</p>
            <p className="text-[15px] text-ink-soft">{subtitle}</p>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
