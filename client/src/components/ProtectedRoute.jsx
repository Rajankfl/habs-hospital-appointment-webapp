import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// <ProtectedRoute roles={['admin']}>...</ProtectedRoute>
// No roles given = any logged-in user can see the page.
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="p-8 text-center text-slate-500">Loading...</p>;

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;

  if (roles && !roles.includes(user.role)) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-red-700">403 – Not allowed</h1>
        <p className="mt-2 text-slate-600">Your account does not have access to this page.</p>
      </main>
    );
  }

  return children;
}
