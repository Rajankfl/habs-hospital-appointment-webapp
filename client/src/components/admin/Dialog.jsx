import { useEffect, useRef } from 'react';

// Pop-up form window. Uses the browser's <dialog>, which keeps keyboard focus inside
// and closes on Escape. Clicking the dark backdrop closes it too.
export default function Dialog({ open, title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="dialog-title"
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(640px,calc(100%-2rem))] rounded-[20px] bg-white p-0 text-ink shadow-[0_24px_60px_-20px_rgba(20,33,61,0.45)] backdrop:bg-ink/45 open:animate-rise backdrop:animate-fade">
      {open && (
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <h2 id="dialog-title" className="text-2xl font-bold tracking-tight">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Close"
              className="-mr-2 -mt-1 flex h-10 w-10 flex-none items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-stone hover:text-ink">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4l10 10M14 4L4 14" /></svg>
            </button>
          </div>
          <div className="mt-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}
