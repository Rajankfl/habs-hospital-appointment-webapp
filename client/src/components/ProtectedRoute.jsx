import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// <ProtectedRoute roles={['admin']}>...</ProtectedRoute>
// No roles given = any logged-in user can see the page.
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="p-8 text-center text-ink-soft">Loading...</p>;

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;

  if (roles && !roles.includes(user.role)) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="animate-pop font-mono text-6xl font-semibold tracking-[-0.06em] text-rhodo">403</p>
        <h1 className="page-title mt-3">Not allowed</h1>
        <p className="mt-2 text-[17px] text-ink-soft">Your account does not have access to this page.</p>
        <Link to="/dashboard" className="btn btn-dark mt-7">Go to my dashboard</Link>
      </main>
    );
  }

  return children;
}
