import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Logo from './Logo';

// Links each role sees in the top bar
const LINKS = {
  guest: [['Find a doctor', '/doctors']],
  patient: [['Find a doctor', '/doctors'], ['My appointments', '/my-appointments']],
  doctor: [['Today', '/doctor/today'], ['My schedule', '/doctor/schedule']],
  receptionist: [['Check-in', '/front-desk'], ['Book walk-in', '/front-desk/book'], ['Find a doctor', '/doctors'], ['Email log', '/notifications']],
  admin: [['Admin panel', '/admin'], ['Find a doctor', '/doctors'], ['Email log', '/notifications']],
};

function initials(name = '') {
  return name.replace(/^Dr\.?\s*/, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

function linkClass({ isActive }) {
  const base = 'block rounded-[10px] px-3.5 py-2.5 font-medium transition-[color,background-color,box-shadow] duration-200';
  return isActive ? `${base} bg-stone text-ink shadow-[inset_0_-2px_0_var(--color-rhodo)]` : `${base} text-ink-soft hover:bg-stone hover:text-ink`;
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false); // menu on small screens

  const links = LINKS[user?.role] || LINKS.guest;

  function handleLogout() {
    setOpen(false);
    logout();
    navigate('/login');
  }

  return (
    <header className="border-b border-line bg-white">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 py-3 sm:px-6">
        <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-2.5 text-ink">
          <Logo />
          <span className="font-display text-[22px] font-bold tracking-tight">HABS</span>
          <span className="hidden border-l border-line pl-2.5 text-[13px] text-muted lg:inline">Hospital appointments</span>
        </Link>

        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="main-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="flex h-11 w-11 items-center justify-center rounded-[10px] hover:bg-stone md:hidden">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M5 5l12 12M17 5L5 17" /> : <path d="M3 6h16M3 11h16M3 16h16" />}
          </svg>
        </button>

        <div id="main-menu"
          className={`${open ? 'flex animate-drop md:animate-none' : 'hidden'} w-full flex-col gap-1 pb-2 pt-3 text-[15px] md:flex md:w-auto md:flex-row md:items-center md:pb-0 md:pt-0`}>
          {links.map(([label, to]) => (
            // end = exact match when another link is under this path (/front-desk vs /front-desk/book)
            <NavLink key={to} to={to} end={links.some(([, other]) => other.startsWith(`${to}/`))}
              onClick={() => setOpen(false)} className={linkClass}>{label}</NavLink>
          ))}

          {user ? (
            <div className="mt-2 flex items-center gap-3 border-t border-line pt-3 md:ml-3 md:mt-0 md:border-l md:border-t-0 md:pl-4 md:pt-0">
              <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-marigold-tint text-[13px] font-semibold">
                {initials(user.name)}
              </span>
              <span className="text-sm text-ink-soft md:hidden">{user.name}</span>
              <button type="button" onClick={handleLogout} className="ml-auto rounded-[10px] px-2 py-2.5 font-medium text-ink-soft hover:text-ink md:ml-0">
                Log out
              </button>
            </div>
          ) : (
            <div className="mt-2 flex gap-2 md:mt-0">
              <NavLink to="/login" onClick={() => setOpen(false)} className={linkClass}>Log in</NavLink>
              <Link to="/register" onClick={() => setOpen(false)} className="btn btn-dark min-h-0 rounded-[10px] px-4 py-2.5">Register</Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
