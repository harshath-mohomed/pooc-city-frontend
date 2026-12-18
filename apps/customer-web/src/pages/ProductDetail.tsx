import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { PublicProduct } from '@pooc/api-client';
import { useAuth } from '../auth/AuthContext';
import { useCart } from '../cart/CartContext';
import { cartMessage } from '../cart/cartMessage';
import { QuantityPicker } from '../components/QuantityPicker';
import { useLocalized } from '../hooks/useLocalized';
import { imageSrc } from '../lib/config';
import { lineCents, money, quantityText, rupees } from '../lib/format';

/** The starting amount: 1 unit, or 500 g (or less when less is available). */
const startQuantity = (p: PublicProduct): number => {
  if (p.stock_status === 'out_of_stock') return p.quantity_step;
  return p.sale_type === 'weight' ? Math.min(500, p.max_quantity) : 1;
};

export function ProductDetail({ product }: { product: PublicProduct }) {
  const { t } = useTranslation();
  const pick = useLocalized();
  const { user } = useAuth();
  const { add, busy } = useCart();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(() => startQuantity(product));
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const src = imageSrc(product.image_url);
  const out = product.stock_status === 'out_of_stock';
  const weight = product.sale_type === 'weight';
  const description = pick(product.description_en ?? '', product.description_si);

  const addToCart = async () => {
    if (!user) {
      // Logged-out visitors log in first, then come back to this item.
      void navigate('/login', { state: { from: `/products/${product.id}` } });
      return;
    }
    setFeedback(null);
    const result = await add(product.id, quantity);
    setFeedback(
      result.ok
        ? { ok: true, text: t('cart.added') }
        : { ok: false, text: cartMessage(t, result, product.sale_type) },
    );
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="aspect-[4/3] overflow-hidden rounded-xl border bg-slate-100">
        {src && <img src={src} alt="" className="h-full w-full object-cover" />}
      </div>

      <div className="space-y-5">
        <span
          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
            out ? 'bg-slate-200 text-slate-600' : 'bg-green-100 text-green-800'
          }`}
        >
          {out ? t('shop.outOfStock') : t('shop.inStock')}
        </span>
        <div>
          <p className="text-sm text-slate-500">
            {pick(product.category.name_en, product.category.name_si)}
          </p>
          <h1 className="text-3xl font-extrabold">{pick(product.name_en, product.name_si)}</h1>
          <p className="mt-1 text-2xl font-bold text-blue-700">
            {money(product.price, product.sale_type, t('shop.perKg'))}
          </p>
        </div>
        {description && <p className="whitespace-pre-line text-slate-600">{description}</p>}

        {!out && (
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-sm font-bold">
                {weight ? t('shop.weight') : t('shop.quantity')}
              </p>
              <QuantityPicker
                saleType={product.sale_type}
                step={product.quantity_step}
                max={product.max_quantity}
                value={quantity}
                onChange={setQuantity}
              />
              <p className="mt-2 text-xs text-slate-500">
                {weight
                  ? t('shop.stepNote', {
                      step: product.quantity_step,
                      max: quantityText('weight', product.max_quantity),
                    })
                  : t('shop.unitMaxNote', { max: product.max_quantity })}
              </p>
            </div>
            <div className="flex items-baseline justify-between border-t pt-4">
              <span className="text-slate-600">{t('shop.priceFor')}</span>
              <span className="text-2xl font-extrabold">
                {rupees(lineCents(product.price, product.sale_type, quantity))}
              </span>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <button
            type="button"
            disabled={out || busy === 'add'}
            onClick={() => void addToCart()}
            className="w-full rounded-lg bg-blue-700 py-3.5 text-lg font-semibold text-white disabled:opacity-50"
          >
            {t('shop.addToCart')}
          </button>
          {feedback && (
            <p
              role={feedback.ok ? 'status' : 'alert'}
              className={`rounded-lg px-3 py-2 text-sm ${
                feedback.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'
              }`}
            >
              {feedback.text}{' '}
              {feedback.ok && (
                <Link to="/cart" className="font-semibold underline">
                  {t('cart.viewCart')}
                </Link>
              )}
            </p>
          )}
        </div>

        <div className="rounded-xl border bg-white p-4">
          <p className="font-semibold">{t('shop.delivery')}</p>
          <p className="text-sm text-slate-500">{t('shop.deliveryText')}</p>
        </div>
      </div>
    </div>
  );
}
