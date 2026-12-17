import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { PublicProduct } from '@pooc/api-client';
import { useLocalized } from '../hooks/useLocalized';
import { imageSrc } from '../lib/config';
import { money } from '../lib/format';

export function ProductCard({ product }: { product: PublicProduct }) {
  const { t } = useTranslation();
  const pick = useLocalized();
  const src = imageSrc(product.image_url);
  const out = product.stock_status === 'out_of_stock';

  return (
    <Link
      to={`/products/${product.id}`}
      className="flex flex-col overflow-hidden rounded-xl border bg-white transition hover:shadow-md"
    >
      <div className="aspect-[4/3] bg-slate-100">
        {src && <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="font-semibold">{pick(product.name_en, product.name_si)}</h3>
        <p className="text-sm text-slate-500">
          {money(product.price, product.sale_type, t('shop.perKg'))}
        </p>
        <span
          className={`mt-2 w-fit rounded-full px-2 py-0.5 text-xs font-semibold ${
            out ? 'bg-slate-200 text-slate-600' : 'bg-green-100 text-green-800'
          }`}
        >
          {out ? t('shop.outOfStock') : t('shop.inStock')}
        </span>
      </div>
    </Link>
  );
}
