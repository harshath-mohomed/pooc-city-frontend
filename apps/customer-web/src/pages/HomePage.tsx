import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { ProductCard } from '../components/ProductCard';
import { useLocalized } from '../hooks/useLocalized';
import { useRemote } from '../hooks/useRemote';
import { unwrap } from '../lib/errors';

export function HomePage() {
  const { t } = useTranslation();
  const pick = useLocalized();

  const categories = useRemote('categories', () => unwrap(api.GET('/api/v1/categories')));
  const items = useRemote('home-items', () =>
    unwrap(api.GET('/api/v1/products', { params: { query: { sort: 'newest', limit: 8 } } })),
  );

  const error = items.error ?? categories.error;

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-blue-50 p-8">
        <div>
          <h1 className="text-2xl font-extrabold">{t('shop.bannerTitle')}</h1>
          <p className="mt-1 text-slate-600">{t('shop.bannerText')}</p>
        </div>
        <Link
          to="/products"
          className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white"
        >
          {t('shop.shopNow')}
        </Link>
      </section>

      <div className="flex flex-wrap gap-2">
        <Link
          to="/products"
          className="rounded-full border border-blue-700 bg-blue-50 px-4 py-1.5 text-sm font-semibold text-blue-700"
        >
          {t('shop.all')}
        </Link>
        {categories.data?.map((c) => (
          <Link
            key={c.id}
            to={`/products?category_id=${c.id}`}
            className="rounded-full border border-slate-300 bg-white px-4 py-1.5 text-sm text-slate-700"
          >
            {pick(c.name_en, c.name_si)}
          </Link>
        ))}
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{t('shop.popular')}</h2>
          <Link to="/products" className="text-sm font-semibold text-blue-700">
            {t('shop.viewAll')}
          </Link>
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        {items.loading && !items.data && <p className="text-slate-500">{t('shop.loading')}</p>}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.data?.data.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </div>
  );
}
