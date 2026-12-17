import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import type { AdminCategory, Product } from '@pooc/api-client';
import { api } from '../api';
import { Toggle } from '../components/Toggle';
import { imageSrc } from '../lib/config';
import { ensureOk, unwrap } from '../lib/errors';
import type { SaleType } from '../lib/format';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // the API refuses anything larger
const input = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm';

interface FormState {
  categoryId: string;
  nameEn: string;
  nameSi: string;
  descEn: string;
  descSi: string;
  saleType: SaleType;
  price: string;
  stock: string;
  maxOrder: string;
  isActive: boolean;
}

async function uploadImage(id: string, file: File) {
  await ensureOk(
    api.POST('/api/v1/admin/products/{id}/image', {
      params: { path: { id } },
      body: { file: '' }, // replaced by the form data below
      bodySerializer: () => {
        const form = new FormData();
        form.append('file', file);
        return form;
      },
    }),
    'Could not upload the image.',
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      {children}
      {hint && <span className="mt-1 block text-xs font-normal text-slate-500">{hint}</span>}
    </label>
  );
}

export function ProductForm({
  categories,
  product,
  notice,
}: {
  categories: AdminCategory[];
  product: Product | null;
  notice?: string;
}) {
  const navigate = useNavigate();
  const [f, setF] = useState<FormState>(() => ({
    categoryId: product?.category.id ?? categories[0]?.id ?? '',
    nameEn: product?.name_en ?? '',
    nameSi: product?.name_si ?? '',
    descEn: product?.description_en ?? '',
    descSi: product?.description_si ?? '',
    saleType: product?.sale_type ?? 'unit',
    price: product?.price ?? '',
    stock: product ? String(product.stock_qty) : '',
    maxOrder: product ? String(product.max_order_qty) : '',
    isActive: product?.is_active ?? true,
  }));
  const [imagePath, setImagePath] = useState<string | null>(product?.image_url ?? null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(notice ?? null);
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setF((s) => ({ ...s, [key]: value }));

  const weight = f.saleType === 'weight';

  const choose = (picked: File | undefined) => {
    setError(null);
    if (!picked) return;
    if (!['image/png', 'image/jpeg'].includes(picked.type)) {
      setError('Choose a JPG or PNG image.');
      return;
    }
    if (picked.size > MAX_IMAGE_BYTES) {
      setError('The image must be 2 MB or smaller.');
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  };

  const removeImage = async () => {
    if (!product || !window.confirm('Remove the current image?')) return;
    try {
      await ensureOk(
        api.DELETE('/api/v1/admin/products/{id}/image', {
          params: { path: { id: product.id } },
        }),
      );
      setImagePath(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not remove the image.');
    }
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    let savedId: string | null = null;
    try {
      const body = {
        category_id: f.categoryId,
        name_en: f.nameEn,
        name_si: f.nameSi,
        description_en: f.descEn,
        description_si: f.descSi,
        sale_type: f.saleType,
        price: f.price.trim(),
        stock_qty: Number(f.stock),
        max_order_qty: Number(f.maxOrder),
        is_active: f.isActive,
      };
      const saved = product
        ? await unwrap(
            api.PATCH('/api/v1/admin/products/{id}', {
              params: { path: { id: product.id } },
              body,
            }),
          )
        : await unwrap(api.POST('/api/v1/admin/products', { body }));
      savedId = saved.id;
      if (file) await uploadImage(saved.id, file);
      void navigate('/products');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      if (savedId && !product) {
        // The item exists now. Open it for editing, so saving again does not create a copy.
        void navigate(`/products/${savedId}`, {
          replace: true,
          state: { notice: `The item was saved, but the image failed: ${message}` },
        });
      } else {
        setError(message);
      }
    } finally {
      setBusy(false);
    }
  };

  const shown = preview ?? imageSrc(imagePath);

  return (
    <form onSubmit={(e) => void save(e)} className="space-y-6">
      <h1 className="text-2xl font-bold">{product ? 'Edit product' : 'Add product'}</h1>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {categories.length === 0 && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Create a category first. Every product belongs to one.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4 rounded-xl border bg-white p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name (English)">
              <input required className={input} value={f.nameEn} onChange={(e) => set('nameEn', e.target.value)} />
            </Field>
            <Field label="Name (Sinhala)">
              <input required className={input} value={f.nameSi} onChange={(e) => set('nameSi', e.target.value)} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Description (English)">
              <textarea rows={3} className={input} value={f.descEn} onChange={(e) => set('descEn', e.target.value)} />
            </Field>
            <Field label="Description (Sinhala)">
              <textarea rows={3} className={input} value={f.descSi} onChange={(e) => set('descSi', e.target.value)} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <select required className={input} value={f.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_en}
                  </option>
                ))}
              </select>
            </Field>
            <div>
              <span className="block text-sm font-medium">Sold by</span>
              <div className="mt-1 flex gap-6 rounded-lg border border-slate-300 px-3 py-2 text-sm">
                {(['unit', 'weight'] as const).map((type) => (
                  <label key={type} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="sale_type"
                      checked={f.saleType === type}
                      onChange={() => set('saleType', type)}
                    />
                    {type === 'unit' ? 'Unit' : 'Weight (kg)'}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={weight ? 'Price (Rs. per kg)' : 'Price (Rs. per unit)'} hint="Above 0, up to 2 decimals">
              <input
                required
                inputMode="decimal"
                className={input}
                value={f.price}
                onChange={(e) => set('price', e.target.value)}
              />
            </Field>
            <Field label={weight ? 'Stock (grams)' : 'Stock (units)'}>
              <input
                required
                type="number"
                min={0}
                step={1}
                className={input}
                value={f.stock}
                onChange={(e) => set('stock', e.target.value)}
              />
            </Field>
            <Field
              label={weight ? 'Max per order (grams)' : 'Max per order (units)'}
              hint={weight ? 'A multiple of 25 g' : undefined}
            >
              <input
                required
                type="number"
                min={weight ? 25 : 1}
                step={weight ? 25 : 1}
                className={input}
                value={f.maxOrder}
                onChange={(e) => set('maxOrder', e.target.value)}
              />
            </Field>
          </div>
          {weight && (
            <p className="text-xs text-slate-500">
              Weight items keep their stock in grams, and customers order in steps of 25 g.
            </p>
          )}

          <label className="flex items-center gap-3 text-sm">
            <Toggle checked={f.isActive} onChange={(v) => set('isActive', v)} label="Active" />
            Active (visible to customers)
          </label>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={busy || categories.length === 0}
              className="rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {busy ? 'Saving...' : 'Save product'}
            </button>
            <Link
              to="/products"
              className="rounded-lg border border-blue-700 px-6 py-2.5 text-sm font-semibold text-blue-700"
            >
              Cancel
            </Link>
          </div>
        </div>

        <div className="space-y-3 self-start rounded-xl border bg-white p-6">
          <p className="text-sm font-medium">Image</p>
          <div className="flex h-48 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50">
            {shown ? (
              <img src={shown} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="text-sm text-slate-500">No image</span>
            )}
          </div>
          <input
            type="file"
            accept="image/png,image/jpeg"
            onChange={(e) => choose(e.target.files?.[0])}
            className="block w-full text-sm"
          />
          <p className="text-xs text-slate-500">
            JPG or PNG, up to 2 MB. A new image is uploaded when you save.
          </p>
          {product && imagePath && (
            <button
              type="button"
              onClick={() => void removeImage()}
              className="text-sm font-semibold text-red-700"
            >
              Remove the current image
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
