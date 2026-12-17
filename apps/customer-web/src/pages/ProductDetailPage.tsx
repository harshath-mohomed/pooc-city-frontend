import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { useRemote } from '../hooks/useRemote';
import { unwrap } from '../lib/errors';
import { ProductDetail } from './ProductDetail';

export function ProductDetailPage() {
  const { id = '' } = useParams();
  const { t } = useTranslation();
  const { data, error, loading } = useRemote(`product:${id}`, () =>
    unwrap(api.GET('/api/v1/products/{id}', { params: { path: { id } } })),
  );

  if (error) {
    return (
      <div className="space-y-3">
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-700">
          {error}
        </p>
        <Link to="/products" className="font-semibold text-blue-700">
          {t('shop.back')}
        </Link>
      </div>
    );
  }
  if (loading || !data || data.id !== id) {
    return <p className="text-slate-500">{t('shop.loading')}</p>;
  }
  return (
    <div className="space-y-4">
      <Link to="/products" className="text-sm font-semibold text-blue-700">
        &larr; {t('shop.back')}
      </Link>
      <ProductDetail key={data.id} product={data} />
    </div>
  );
}
