import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from './auth/AuthContext';
import { LanguageSwitch } from './LanguageSwitch';

const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2';

export function RegisterPage() {
  const { t, i18n } = useTranslation();
  const { user, register } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const result = await register({
      full_name: fullName,
      email,
      phone,
      password,
      language: i18n.language === 'si' ? 'si' : 'en',
    });
    setBusy(false);
    if (!result.ok) setError(result.message);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-sm space-y-5 rounded-xl bg-white p-8 shadow">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-lg font-extrabold text-blue-700">
            POOC CITY
          </Link>
          <LanguageSwitch />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{t('auth.registerTitle')}</h1>
          <p className="text-sm text-slate-500">{t('auth.registerSubtitle')}</p>
        </div>
        <form onSubmit={(e) => void submit(e)} className="space-y-4">
          <label className="block text-sm font-medium">
            {t('auth.fullName')}
            <input
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block text-sm font-medium">
            {t('auth.email')}
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block text-sm font-medium">
            {t('auth.phone')}
            <input
              type="tel"
              required
              autoComplete="tel"
              placeholder="07X XXX XXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block text-sm font-medium">
            {t('auth.password')}
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
            <span className="text-xs font-normal text-slate-500">{t('auth.passwordHint')}</span>
          </label>
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-blue-700 py-2.5 font-semibold text-white disabled:opacity-60"
          >
            {busy ? t('auth.working') : t('auth.register')}
          </button>
        </form>
        <p className="text-center text-sm">
          <Link to="/login" state={location.state} className="font-semibold text-blue-700">
            {t('auth.haveAccount')}
          </Link>
        </p>
      </div>
    </div>
  );
}
