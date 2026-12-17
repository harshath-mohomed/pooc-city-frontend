export type SaleType = 'unit' | 'weight';

const fmt = (value: number) =>
  value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** "Rs. 325.00" or "Rs. 325.00 / kg" for weight items. */
export const money = (price: string, saleType: SaleType, perKg = '/ kg'): string =>
  `Rs. ${fmt(Number(price))}${saleType === 'weight' ? ` ${perKg}` : ''}`;

export const rupees = (cents: number): string => `Rs. ${fmt(cents / 100)}`;

/**
 * The price of a quantity, in cents. Weight prices are per kg and quantities in grams.
 * Whole-number maths only, rounded half up, the same way as the server.
 */
export const lineCents = (price: string, saleType: SaleType, quantity: number): number => {
  const cents = Math.round(Number(price) * 100);
  return saleType === 'weight'
    ? Math.floor((cents * quantity + 500) / 1000)
    : cents * quantity;
};

/** "500 g", "1.5 kg", or the number of units. */
export const quantityText = (saleType: SaleType, quantity: number): string =>
  saleType === 'weight'
    ? quantity >= 1000
      ? `${quantity / 1000} kg`
      : `${quantity} g`
    : String(quantity);
