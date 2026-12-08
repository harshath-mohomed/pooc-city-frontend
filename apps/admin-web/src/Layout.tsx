import { NavLink, Outlet } from 'react-router';
import { ApiStatus } from './ApiStatus';

const links = [
  ['/orders', 'Orders'],
  ['/products', 'Products'],
  ['/categories', 'Categories'],
  ['/users', 'Users'],
];

export function Layout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="flex items-center gap-6 border-b bg-white px-6 py-3">
        <span className="text-lg font-extrabold text-blue-700">POOC CITY Admin</span>
        <nav className="flex gap-4 text-sm">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                isActive ? 'font-semibold text-blue-700' : 'text-slate-600'
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl space-y-4 p-6">
        <Outlet />
        <ApiStatus />
      </main>
    </div>
  );
}
