import { Link, NavLink, Outlet } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from './auth/AuthContext';
import { LanguageSwitch } from './LanguageSwitch';
import { ApiStatus } from './ApiStatus';

export function Layout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const links = [
    ['/', t('nav.home')],
    ['/products', t('nav.products')],
    ['/cart', t('nav.cart')],
    ['/orders', t('nav.orders')],
    ['/account', t('nav.account')],
  ];
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="flex items-center gap-6 border-b bg-white px-6 py-3">
        <span className="text-lg font-extrabold text-blue-700">POOC CITY</span>
        <nav className="flex gap-4 text-sm">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                isActive ? 'font-semibold text-blue-700' : 'text-slate-600'
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          <LanguageSwitch />
          {user ? (
            <>
              <span className="text-slate-700">{user.full_name}</span>
              <button
                onClick={() => void logout()}
                className="rounded border border-slate-300 px-3 py-1 text-slate-700 hover:bg-slate-100"
              >
                {t('auth.logout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="font-semibold text-blue-700">
                {t('auth.login')}
              </Link>
              <Link
                to="/register"
                className="rounded bg-blue-700 px-3 py-1 font-semibold text-white"
              >
                {t('auth.register')}
              </Link>
            </>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-4 p-6">
        <Outlet />
        <ApiStatus />
      </main>
    </div>
  );
}
