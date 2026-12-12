import { describe, expect, it } from 'vitest';
import { mockQuotes } from '../data/quotes';
import { isValidQuote, itemTotal, money, numericError, totals } from './quote';
describe('quote calculations', () => {
  it('formats INR with Indian grouping and retains USD support', () => {
    expect(money(12500000)).toBe('₹1,25,000.00');
    expect(money(123456789)).toBe('₹12,34,567.89');
    expect(money(12500000, 'USD')).toBe('$125,000.00');
    expect(money(0)).toBe('₹0.00');
  });
  it('calculates the first dataset with discount before tax', () => {
    expect(totals(mockQuotes[0])).toEqual({
      subtotal: 6250000,
      discount: 625000,
      tax: 450000,
      total: 6075000,
    });
  });
  it('calculates a second dataset', () => {
    expect(totals(mockQuotes[1])).toEqual({
      subtotal: 2550000,
      discount: 0,
      tax: 127500,
      total: 2677500,
    });
  });
  it('rounds fractional quantities to paise', () => {
    expect(
      itemTotal({ id: 'a', name: 'a', description: '', quantity: '1.25', rate: '19.99' }),
    ).toBe(2499);
  });
  it('handles empty quotes and full discounts', () => {
    expect(totals({ ...mockQuotes[0], items: [] }).total).toBe(0);
    expect(totals({ ...mockQuotes[0], discount: '100' }).total).toBe(0);
  });
  it.each(['', ' ', '-1', 'abc', 'Infinity', '1e3', '1.234', '1000001'])(
    'rejects invalid rates %s',
    (value) => {
      expect(numericError(value, 'rate')).toBeTruthy();
    },
  );
  it('validates bounds and allows zero rates', () => {
    expect(numericError('0', 'rate')).toBeUndefined();
    expect(numericError('0', 'quantity')).toBeTruthy();
    expect(numericError('10001', 'quantity')).toBeTruthy();
    expect(numericError('101', 'percent')).toBeTruthy();
  });
  it('keeps invalid inputs from contaminating totals', () => {
    expect(itemTotal({ ...mockQuotes[0].items[0], rate: '' })).toBe(0);
    expect(isValidQuote({ ...mockQuotes[0], items: [] })).toBe(false);
    expect(
      isValidQuote({ ...mockQuotes[0], items: [{ ...mockQuotes[0].items[0], name: ' ' }] }),
    ).toBe(false);
    expect(isValidQuote(mockQuotes[1])).toBe(true);
  });
});
