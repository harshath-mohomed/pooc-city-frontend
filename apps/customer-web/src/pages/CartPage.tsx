import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { CartItem } from '@pooc/api-client';
import { useAuth } from '../auth/AuthContext';
import { useCart } from '../cart/CartContext';
import { cartMessage } from '../cart/cartMessage';
import { CartStepper } from '../components/CartStepper';
import { useLocalized } from '../hooks/useLocalized';
import { imageSrc } from '../lib/config';
import { money, quantityText, rupees } from '../lib/format';

const MIN_ORDER_CENTS = 15000; // Rs. 150 (FR-24)
const toCents = (amount: string) => Math.round(Number(amount) * 100);

function Line({
  item,
  busy,
  onQuantity,
  onRemove,
}: {
  item: CartItem;
  busy: boolean;
  onQuantity: (quantity: number) => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation();
  const pick = useLocalized();
  const src = imageSrc(item.product.image_url);
  return (
    <tr className={`border-t ${item.issue ? 'bg-red-50' : ''}`}>
      <td className="px-4 py-4">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
            {src && <img src={src} alt="" className="h-full w-full object-cover" />}
          </div>
          <div>
            <Link to={`/products/${item.product.id}`} className="font-semibold hover:underline">
              {pick(item.product.name_en, item.product.name_si)}
            </Link>
            <button
              onClick={onRemove}
              disabled={busy}
              className="block text-xs text-slate-500 underline disabled:opacity-40"
            >
              {t('cart.remove')}
            </button>
            {item.issue && (
              <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                {t(`cart.issues.${item.issue}`, {
                  max: quantityText(item.product.sale_type, item.max_quantity),
                })}
              </p>
            )}
          </div>
        </div>
      </td>
      <td className="px-4 py-4 text-sm">
        {money(item.unit_price, item.product.sale_type, t('shop.perKg'))}
      </td>
      <td className="px-4 py-4">
        <CartStepper
          saleType={item.product.sale_type}
          step={item.product.quantity_step}
          value={item.quantity}
          max={item.max_quantity}
          disabled={busy}
          onChange={onQuantity}
        />
      </td>
      <td className="px-4 py-4 text-right font-semibold">{rupees(toCents(item.line_total))}</td>
    </tr>
  );
}

export function CartPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { cart, loading, busy, setQuantity, remove, clear } = useCart();
  const [message, setMessage] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="mx-auto max-w-md space-y-4 rounded-xl border bg-white p-8 text-center">
        <h1 className="text-xl font-bold">{t('cart.loginTitle')}</h1>
        <p className="text-slate-500">{t('cart.loginText')}</p>
        <div className="flex justify-center gap-3">
          <Link
            to="/login"
            state={{ from: '/cart' }}
            className="rounded-lg border border-blue-700 px-5 py-2 font-semibold text-blue-700"
          >
            {t('auth.login')}
          </Link>
          <Link
            to="/register"
            state={{ from: '/cart' }}
            className="rounded-lg bg-blue-700 px-5 py-2 font-semibold text-white"
          >
            {t('auth.register')}
          </Link>
        </div>
      </div>
    );
  }
  if (loading || !cart) return <p className="text-slate-500">{t('shop.loading')}</p>;

  const change = async (item: CartItem, quantity: number) => {
    setMessage(null);
    const result = await setQuantity(item.id, quantity);
    if (!result.ok) setMessage(cartMessage(t, result, item.product.sale_type));
  };
  const drop = async (item: CartItem) => {
    setMessage(null);
    const result = await remove(item.id);
    if (!result.ok) setMessage(cartMessage(t, result, item.product.sale_type));
  };
  const empty = async () => {
    if (!window.confirm(t('cart.confirmEmpty'))) return;
    setMessage(null);
    const result = await clear();
    if (!result.ok) setMessage(cartMessage(t, result));
  };

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-md space-y-4 rounded-xl border bg-white p-8 text-center">
        <h1 className="text-xl font-bold">{t('cart.title')}</h1>
        <p className="text-slate-500">{t('cart.empty')}</p>
        <Link
          to="/products"
          className="inline-block rounded-lg bg-blue-700 px-5 py-2 font-semibold text-white"
        >
          {t('cart.continueShopping')}
        </Link>
      </div>
    );
  }

  const subtotal = toCents(cart.subtotal);
  const missing = Math.max(0, MIN_ORDER_CENTS - subtotal);
  const blocked = cart.has_issues || missing > 0 || busy !== null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">{t('cart.title')}</h1>
        <button
          onClick={() => void empty()}
          disabled={busy !== null}
          className="text-sm text-slate-500 underline disabled:opacity-40"
        >
          {t('cart.emptyCart')}
        </button>
      </div>

      {message && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {message}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-left">
            <thead className="bg-slate-100 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">{t('cart.item')}</th>
                <th className="px-4 py-3">{t('cart.price')}</th>
                <th className="px-4 py-3">{t('cart.quantity')}</th>
                <th className="px-4 py-3 text-right">{t('cart.total')}</th>
              </tr>
            </thead>
            <tbody>
              {cart.items.map((item) => (
                <Line
                  key={item.id}
                  item={item}
                  busy={busy === item.id}
                  onQuantity={(q) => void change(item, q)}
                  onRemove={() => void drop(item)}
                />
              ))}
            </tbody>
          </table>
        </div>

        <aside className="space-y-4 self-start rounded-xl border bg-white p-6">
          <h2 className="text-lg font-bold">{t('cart.summary')}</h2>
          <div className="flex justify-between">
            <span className="text-slate-600">{t('cart.subtotal')}</span>
            <span className="font-bold">{rupees(subtotal)}</span>
          </div>
          <p className="text-xs text-slate-500">{t('cart.deliveryNote')}</p>
          {missing > 0 ? (
            <p className="text-xs font-semibold text-amber-700">
              {t('cart.minMissing', { amount: rupees(missing) })}
            </p>
          ) : (
            <p className="text-xs font-semibold text-green-700">{t('cart.minReached')}</p>
          )}
          {cart.has_issues && (
            <p className="text-xs font-semibold text-red-700">{t('cart.issuesNote')}</p>
          )}
          {blocked ? (
            <button
              disabled
              className="w-full rounded-lg bg-blue-700 py-3 font-semibold text-white opacity-50"
            >
              {t('cart.checkout')}
            </button>
          ) : (
            <Link
              to="/checkout"
              className="block w-full rounded-lg bg-blue-700 py-3 text-center font-semibold text-white"
            >
              {t('cart.checkout')}
            </Link>
          )}
          <Link to="/products" className="block text-center text-sm font-semibold text-blue-700">
            {t('cart.continueShopping')}
          </Link>
        </aside>
      </div>
    </div>
  );
}
