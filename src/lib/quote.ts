import type { LineItem, Quote } from '../types';
/** Default to INR with lakh/crore grouping; hosts can also supply USD. */
export const money = (minorUnits: number, currency: Quote['currency'] = 'INR') =>
  new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
  }).format(minorUnits / 100);
export function numericError(
  value: string,
  kind: 'quantity' | 'rate' | 'percent',
): string | undefined {
  if (!value.trim()) return 'Required';
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return 'Use a number with up to 2 decimals';
  const number = Number(value);
  if (kind === 'quantity' && number <= 0) return 'Must be greater than 0';
  const max = kind === 'percent' ? 100 : kind === 'quantity' ? 10000 : 1000000;
  if (number > max) return `Maximum ${max.toLocaleString('en-IN')}`;
}
export function itemTotal(item: LineItem) {
  // Invalid draft inputs contribute zero; completion actions stay disabled until valid.
  return numericError(item.quantity, 'quantity') || numericError(item.rate, 'rate')
    ? 0
    : Math.round(Number(item.quantity) * Math.round(Number(item.rate) * 100));
}
export function totals(quote: Quote) {
  const subtotal = quote.items.reduce((sum, item) => sum + itemTotal(item), 0);
  const discount = numericError(quote.discount, 'percent')
    ? 0
    : Math.round((subtotal * Number(quote.discount)) / 100);
  // Apply tax after the discount, rounding each adjustment to a minor unit (paise/cents).
  const tax = numericError(quote.tax, 'percent')
    ? 0
    : Math.round(((subtotal - discount) * Number(quote.tax)) / 100);
  return { subtotal, discount, tax, total: subtotal - discount + tax };
}
export function isValidQuote(quote: Quote) {
  return (
    quote.items.length > 0 &&
    quote.items.every(
      (item) =>
        item.name.trim() &&
        !numericError(item.quantity, 'quantity') &&
        !numericError(item.rate, 'rate'),
    ) &&
    !numericError(quote.tax, 'percent') &&
    !numericError(quote.discount, 'percent')
  );
}
