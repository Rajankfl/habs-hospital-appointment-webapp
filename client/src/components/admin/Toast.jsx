// Small "Saved" message at the bottom of the screen
export default function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <p role="status" className="flex animate-rise items-center gap-2.5 rounded-full bg-ink px-5 py-3 font-semibold text-white shadow-[0_12px_30px_-12px_rgba(20,33,61,0.6)]">
        <svg aria-hidden="true" className="text-marigold" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m3 8.5 3 3 7-7" /></svg>
        {message}
      </p>
    </div>
  );
}
