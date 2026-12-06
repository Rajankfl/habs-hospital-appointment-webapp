import { Link, Navigate } from 'react-router-dom';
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
  // An admin starts on the admin panel (US-09)
  if (user.role === 'admin') return <Navigate to="/admin/reports" replace />;
  // A receptionist starts on the front desk check-in list (US-10)
  if (user.role === 'receptionist') return <Navigate to="/front-desk" replace />;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-12">
      <p className="eyebrow font-semibold">{TITLES[user.role]}</p>
      <h1 className="page-title mt-1">Welcome, {user.name}</h1>
      <p className="mt-2 text-[17px] text-ink-soft">You are logged in as <b className="text-ink">{user.role}</b>.</p>

      <div className="mt-8 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(260px,1fr))]">
        <Link to="/doctors" className="card card-lift flex animate-rise flex-col gap-2 p-6 hover:border-ink">
          <span className="font-display text-xl font-bold">Find a doctor</span>
          <span className="text-ink-soft">Search doctors and check their free times.</span>
        </Link>
        <Link to="/notifications" style={{ animationDelay: '60ms' }} className="card card-lift flex animate-rise flex-col gap-2 p-6 hover:border-ink">
          <span className="font-display text-xl font-bold">Email log</span>
          <span className="text-ink-soft">See every confirmation, reminder and change notice.</span>
        </Link>
      </div>
    </main>
  );
}
