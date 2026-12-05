import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="border-b bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-bold text-sky-800">HABS</Link>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/doctors" className="text-slate-700 hover:text-sky-700">Find a doctor</Link>
          {user ? (
            <>
              {user.role === 'patient' ? (
                <Link to="/my-appointments" className="text-slate-700 hover:text-sky-700">My appointments</Link>
              ) : (
                <Link to="/dashboard" className="text-slate-700 hover:text-sky-700">Dashboard</Link>
              )}
              <button onClick={handleLogout} className="text-slate-700 hover:text-sky-700">Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-slate-700 hover:text-sky-700">Log in</Link>
              <Link to="/register" className="rounded bg-sky-700 px-3 py-1.5 text-white hover:bg-sky-800">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
