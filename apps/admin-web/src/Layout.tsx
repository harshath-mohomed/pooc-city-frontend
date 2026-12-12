import { NavLink, Outlet } from 'react-router';
import { useAuth } from './auth/AuthContext';
import { ApiStatus } from './ApiStatus';

const links = [
  ['/orders', 'Orders'],
  ['/products', 'Products'],
  ['/categories', 'Categories'],
  ['/users', 'Users'],
];

export function Layout() {
  const { user, logout } = useAuth();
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
        <div className="ml-auto flex items-center gap-3 text-sm">
          <span className="text-slate-700">{user?.full_name}</span>
          <button
            onClick={() => void logout()}
            className="rounded border border-slate-300 px-3 py-1 text-slate-700 hover:bg-slate-100"
          >
            Log out
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-4 p-6">
        <Outlet />
        <ApiStatus />
      </main>
    </div>
  );
}
