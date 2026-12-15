import { useLocation, useParams } from 'react-router';
import { api } from '../api';
import { useRemote } from '../hooks/useRemote';
import { unwrap } from '../lib/errors';
import { ProductForm } from './ProductForm';

/** Loads the categories (and the product when editing), then shows the form. */
export function ProductFormPage() {
  const { id } = useParams();
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;

  const categories = useRemote('categories', () =>
    unwrap(api.GET('/api/v1/admin/categories')),
  );
  const product = useRemote(`product:${id ?? 'new'}`, async () =>
    id
      ? await unwrap(
          api.GET('/api/v1/admin/products/{id}', { params: { path: { id } } }),
        )
      : null,
  );

  const error = categories.error ?? product.error;
  if (error) {
    return (
      <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
        {error}
      </p>
    );
  }
  if (categories.loading || product.loading || !categories.data || product.data === undefined) {
    return <p className="text-slate-500">Loading...</p>;
  }
  return (
    <ProductForm
      key={id ?? 'new'}
      categories={categories.data}
      product={product.data}
      notice={notice}
    />
  );
}
