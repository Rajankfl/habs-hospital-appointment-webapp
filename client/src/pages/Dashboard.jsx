import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const TITLES = {
  patient: 'Patient dashboard',
  doctor: 'Doctor dashboard',
  receptionist: 'Front desk dashboard',
  admin: 'Admin dashboard',
};

// Landing page after login. Each role sees its own heading here;
// the real content for each role is added in its own user story.
export default function Dashboard() {
  const { user } = useAuth();

  // A patient's dashboard is their appointments list (US-05)
  if (user.role === 'patient') return <Navigate to="/my-appointments" replace />;
  // A doctor starts on today's list (US-07)
  if (user.role === 'doctor') return <Navigate to="/doctor/today" replace />;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold text-sky-800">{TITLES[user.role]}</h1>
      <p className="mt-2 text-slate-600">Welcome, {user.name}. You are logged in as <b>{user.role}</b>.</p>
    </main>
  );
}
