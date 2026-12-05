import { Suspense } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

const TABS = [
  ['Reports', '/admin/reports'],
  ['Departments', '/admin/departments'],
  ['Doctors', '/admin/doctors'],
  ['Users', '/admin/users'],
  ['Activity log', '/admin/activity'],
];

// Frame for every admin page (US-09): section tabs on top, the page below
export default function AdminLayout() {
  const { pathname } = useLocation();

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
      <nav aria-label="Admin sections" className="-mx-4 overflow-x-auto px-4 pb-1">
        <div className="inline-flex gap-1 rounded-full border border-line bg-white p-1">
          {TABS.map(([label, to]) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => `whitespace-nowrap rounded-full px-4 py-2 text-[15px] font-semibold transition-colors duration-200 ${
                isActive ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink'}`}>
              {label}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* key = path, so each admin page fades in while the tabs stay put */}
      <div key={pathname} className="mt-8 animate-fade">
        <Suspense fallback={<p className="text-ink-soft">Loading...</p>}>
          <Outlet />
        </Suspense>
      </div>
    </main>
  );
}
