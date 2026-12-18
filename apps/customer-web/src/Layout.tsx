import { useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from './auth/AuthContext';
import { useCart } from './cart/CartContext';
import { LanguageSwitch } from './LanguageSwitch';
import { ApiStatus } from './ApiStatus';

export function Layout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [text, setText] = useState('');

  const links = [
    ['/', t('nav.home')],
    ['/products', t('nav.products')],
    ['/orders', t('nav.orders')],
    ['/account', t('nav.account')],
  ];

  const search = (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    void navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b bg-white px-6 py-3">
        <Link to="/" className="text-lg font-extrabold text-blue-700">
          POOC CITY
        </Link>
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
        <form onSubmit={search} className="order-last w-full md:order-none md:w-72">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('shop.searchPlaceholder')}
            aria-label={t('shop.searchPlaceholder')}
            className="w-full rounded-full border border-slate-300 px-4 py-1.5 text-sm"
          />
        </form>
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
          <Link
            to="/cart"
            className="rounded border border-blue-700 px-3 py-1 font-semibold text-blue-700"
          >
            {t('nav.cart')}
            {user && ` (${cart?.item_count ?? 0})`}
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-4 p-6">
        <Outlet />
        <ApiStatus />
      </main>
    </div>
  );
}
