// Dark side panel next to the login and register forms
const POINTS = [
  'Book with any doctor in under a minute',
  'Keep all your tokens and past visits in one place',
  'Reschedule or cancel without calling',
];

export default function AuthPanel() {
  return (
    <aside aria-label="Why an account" style={{ animationDelay: '120ms' }} className="animate-rise rounded-[20px] bg-ink p-8 text-white">
      <p className="font-display text-2xl font-bold tracking-tight">One account for every visit</p>
      <ul className="mt-6 space-y-4">
        {POINTS.map((point, i) => (
          <li key={point} style={{ animationDelay: `${250 + i * 80}ms` }} className="flex animate-rise gap-3.5">
            <span className="font-mono text-marigold">{String(i + 1).padStart(2, '0')}</span>
            <span className="leading-relaxed text-[#e2e6ee]">{point}</span>
          </li>
        ))}
      </ul>
      <p className="mt-7 border-t border-dashed border-[#3a4766] pt-5 text-sm text-[#c9cfdb]">Doctors and hospital staff log in here too.</p>
    </aside>
  );
}
