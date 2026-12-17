import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { Category } from '@pooc/api-client';
import { api } from '../api';
import { Pagination } from '../components/Pagination';
import { ProductCard } from '../components/ProductCard';
import { useLocalized } from '../hooks/useLocalized';
import { useRemote } from '../hooks/useRemote';
import { unwrap } from '../lib/errors';

const LIMIT = 12;
const SORTS = ['name', 'price_asc', 'price_desc', 'newest'] as const;
type Sort = (typeof SORTS)[number];
const SORT_KEYS: Record<Sort, string> = {
  name: 'shop.sortName',
  price_asc: 'shop.sortPriceAsc',
  price_desc: 'shop.sortPriceDesc',
  newest: 'shop.sortNewest',
};

const field = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm';

interface FiltersProps {
  categories: Category[];
  categoryId: string;
  minPrice: string;
  maxPrice: string;
  inStock: boolean;
  onApply: (changes: Record<string, string | null>) => void;
  onClear: () => void;
}

/** The sidebar. It starts again from the web address whenever the address changes (see the key below). */
function Filters(props: FiltersProps) {
  const { t } = useTranslation();
  const pick = useLocalized();
  const [categoryId, setCategoryId] = useState(props.categoryId);
  const [min, setMin] = useState(props.minPrice);
  const [max, setMax] = useState(props.maxPrice);
  const [inStock, setInStock] = useState(props.inStock);

  return (
    <aside className="space-y-5 self-start rounded-xl border bg-white p-5">
      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-bold">{t('shop.category')}</legend>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="category"
            checked={categoryId === ''}
            onChange={() => setCategoryId('')}
          />
          {t('shop.all')}
        </label>
        {props.categories.map((c) => (
          <label key={c.id} className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="category"
              checked={categoryId === c.id}
              onChange={() => setCategoryId(c.id)}
            />
            {pick(c.name_en, c.name_si)}
          </label>
        ))}
      </fieldset>

      <div>
        <p className="mb-1 text-sm font-bold">{t('shop.price')}</p>
        <div className="grid grid-cols-2 gap-2">
          <input
            className={field}
            inputMode="decimal"
            placeholder={t('shop.min')}
            aria-label={t('shop.min')}
            value={min}
            onChange={(e) => setMin(e.target.value)}
          />
          <input
            className={field}
            inputMode="decimal"
            placeholder={t('shop.max')}
            aria-label={t('shop.max')}
            value={max}
            onChange={(e) => setMax(e.target.value)}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
        {t('shop.inStockOnly')}
      </label>

      <div className="space-y-2">
        <button
          className="w-full rounded-lg border border-blue-700 py-2 text-sm font-semibold text-blue-700"
          onClick={() =>
            props.onApply({
              category_id: categoryId,
              min_price: min.trim(),
              max_price: max.trim(),
              in_stock: inStock ? 'true' : null,
            })
          }
        >
          {t('shop.apply')}
        </button>
        <button className="w-full text-sm text-slate-500" onClick={props.onClear}>
          {t('shop.clear')}
        </button>
      </div>
    </aside>
  );
}

export function ProductsPage() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();

  const q = params.get('q') ?? '';
  const categoryId = params.get('category_id') ?? '';
  const minPrice = params.get('min_price') ?? '';
  const maxPrice = params.get('max_price') ?? '';
  const inStock = params.get('in_stock') === 'true';
  const sortParam = params.get('sort') ?? 'name';
  const sort: Sort = (SORTS as readonly string[]).includes(sortParam) ? (sortParam as Sort) : 'name';
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
    }
    if (!('page' in changes)) next.delete('page'); // a new filter starts at page 1
    setParams(next);
  };

  const categories = useRemote('categories', () => unwrap(api.GET('/api/v1/categories')));
  const list = useRemote(params.toString(), () =>
    unwrap(
      api.GET('/api/v1/products', {
        params: {
          query: {
            q: q || undefined,
            category_id: categoryId || undefined,
            min_price: minPrice || undefined,
            max_price: maxPrice || undefined,
            in_stock: inStock ? true : undefined,
            sort,
            page,
            limit: LIMIT,
          },
        },
      }),
    ),
  );

  const meta = list.data?.meta;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            {q ? t('shop.resultsFor', { q }) : t('shop.results')}
          </h1>
          {meta && (
            <p className="text-sm text-slate-500">{t('shop.count', { count: meta.total })}</p>
          )}
        </div>
        <label className="flex items-center gap-2 text-sm">
          {t('shop.sort')}
          <select
            className={`${field} w-auto`}
            value={sort}
            onChange={(e) => update({ sort: e.target.value === 'name' ? null : e.target.value })}
          >
            {SORTS.map((s) => (
              <option key={s} value={s}>
                {t(SORT_KEYS[s])}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <Filters
          key={params.toString()}
          categories={categories.data ?? []}
          categoryId={categoryId}
          minPrice={minPrice}
          maxPrice={maxPrice}
          inStock={inStock}
          onApply={update}
          onClear={() => setParams(q ? { q } : {})}
        />

        <div className="space-y-6">
          {list.error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {list.error}
            </p>
          )}
          {list.loading && !list.data && <p className="text-slate-500">{t('shop.loading')}</p>}
          {list.data && list.data.data.length === 0 && (
            <p className="rounded-xl border bg-white p-8 text-center text-slate-500">
              {t('shop.noResults')}
            </p>
          )}
          <div
            className={`grid gap-5 sm:grid-cols-2 xl:grid-cols-3 ${list.loading ? 'opacity-60' : ''}`}
          >
            {list.data?.data.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          {meta && (
            <Pagination
              page={meta.page}
              limit={meta.limit}
              total={meta.total}
              onPage={(p) => update({ page: String(p) })}
            />
          )}
        </div>
      </div>
    </div>
  );
}
