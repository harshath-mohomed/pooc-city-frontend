import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import type { Product } from '@pooc/api-client';
import { api } from '../api';
import { Pagination } from '../components/Pagination';
import { Toggle } from '../components/Toggle';
import { useRemote } from '../hooks/useRemote';
import { imageSrc } from '../lib/config';
import { ensureOk, unwrap } from '../lib/errors';
import { money, stockLevel, stockText } from '../lib/format';

const LIMIT = 10;
const control = 'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm';

function StockBadge({ product }: { product: Product }) {
  const level = stockLevel(product.sale_type, product.stock_qty);
  if (level === 'ok') return null;
  return (
    <span
      className={`ml-2 rounded-full px-2 py-0.5 text-xs font-semibold ${
        level === 'out' ? 'bg-slate-200 text-slate-600' : 'bg-amber-100 text-amber-800'
      }`}
    >
      {level === 'out' ? 'Out of stock' : 'Low stock'}
    </span>
  );
}

export function ProductsPage() {
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState<string | null>(null);

  const categories = useRemote('categories', () =>
    unwrap(api.GET('/api/v1/admin/categories')),
  );
  const list = useRemote(JSON.stringify({ q, categoryId, showInactive, page }), () =>
    unwrap(
      api.GET('/api/v1/admin/products', {
        params: {
          query: {
            q: q || undefined,
            category_id: categoryId || undefined,
            is_active: showInactive ? undefined : true,
            page,
            limit: LIMIT,
          },
        },
      }),
    ),
  );

  const search = (e: FormEvent) => {
    e.preventDefault();
    setQ(text.trim());
    setPage(1);
  };

  const setActive = async (p: Product, value: boolean) => {
    setNotice(null);
    try {
      await ensureOk(
        api.PATCH('/api/v1/admin/products/{id}', {
          params: { path: { id: p.id } },
          body: { is_active: value },
        }),
      );
      list.reload();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Something went wrong.');
    }
  };

  const rows = list.data?.data;
  const meta = list.data?.meta;
  const error = list.error ?? categories.error ?? notice;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <Link
          to="/products/new"
          className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white"
        >
          + Add product
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <form onSubmit={search} className="flex gap-2">
          <input
            className={`${control} w-64`}
            placeholder="Search products"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="rounded-lg border border-blue-700 px-3 py-2 text-sm font-semibold text-blue-700">
            Search
          </button>
        </form>
        <select
          className={control}
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setPage(1);
          }}
          aria-label="Category"
        >
          <option value="">Category: All</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name_en}
            </option>
          ))}
        </select>
        <label className="ml-auto flex items-center gap-2 text-sm text-slate-600">
          <Toggle
            checked={showInactive}
            label="Show inactive"
            onChange={(v) => {
              setShowInactive(v);
              setPage(1);
            }}
          />
          Show inactive
        </label>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Sold by</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Active</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows?.map((p) => {
              const src = imageSrc(p.image_url);
              return (
                <tr key={p.id} className="border-t">
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-3">
                      {src ? (
                        <img src={src} alt="" className="h-10 w-10 rounded object-cover" />
                      ) : (
                        <div className="h-10 w-10 rounded bg-slate-100" />
                      )}
                      <div>
                        <div className="font-semibold">{p.name_en}</div>
                        <div className="text-xs text-slate-500">{p.name_si}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2">{p.category.name_en}</td>
                  <td className="px-4 py-2 capitalize text-slate-600">{p.sale_type}</td>
                  <td className="px-4 py-2 font-semibold">{money(p.price, p.sale_type)}</td>
                  <td className="px-4 py-2">
                    {stockText(p.sale_type, p.stock_qty)}
                    <StockBadge product={p} />
                  </td>
                  <td className="px-4 py-2">
                    <Toggle
                      checked={p.is_active}
                      label={`${p.name_en} is active`}
                      onChange={(v) => void setActive(p, v)}
                    />
                  </td>
                  <td className="px-4 py-2">
                    <Link
                      to={`/products/${p.id}`}
                      className="rounded-lg border border-blue-700 px-3 py-1.5 text-sm font-semibold text-blue-700"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              );
            })}
            {rows?.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No products match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {list.loading && <p className="p-4 text-sm text-slate-500">Loading...</p>}
      </div>

      {meta && <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPage={setPage} />}
    </div>
  );
}
