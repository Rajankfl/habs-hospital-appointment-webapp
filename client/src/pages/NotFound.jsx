import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="animate-pop font-mono text-6xl font-semibold tracking-[-0.06em] text-rhodo">404</p>
      <h1 className="page-title mt-3">Page not found</h1>
      <p className="mt-2 text-[17px] text-ink-soft">This page doesn't exist or has moved.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn btn-dark">Back to home</Link>
        <Link to="/doctors" className="btn btn-outline">Find a doctor</Link>
      </div>
    </main>
  );
}
