export type SaleType = 'unit' | 'weight';
export type StockLevel = 'ok' | 'low' | 'out';

export const money = (price: string, saleType: SaleType): string =>
  `Rs. ${Number(price).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}${saleType === 'weight' ? ' / kg' : ''}`;

/** Weight stock is kept in grams and shown in kg. */
export const stockText = (saleType: SaleType, qty: number): string =>
  saleType === 'weight'
    ? `${(qty / 1000).toLocaleString('en-US', { maximumFractionDigits: 3 })} kg`
    : `${qty.toLocaleString('en-US')} ${qty === 1 ? 'unit' : 'units'}`;

// Only a hint on the screen. The real low-stock alerts are a Phase 2 story.
export const stockLevel = (saleType: SaleType, qty: number): StockLevel => {
  if (saleType === 'weight') return qty < 25 ? 'out' : qty < 5000 ? 'low' : 'ok';
  return qty <= 0 ? 'out' : qty < 10 ? 'low' : 'ok';
};
