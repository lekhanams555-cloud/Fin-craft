import type { CurrencyCode } from '../types';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  name: string;
  rateToUSD: number; // Value of 1 unit of currency in USD
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', rateToUSD: 0.0119, locale: 'en-IN' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', rateToUSD: 1.0, locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', rateToUSD: 1.08, locale: 'en-IE' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', rateToUSD: 1.27, locale: 'en-GB' },
  AED: { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', rateToUSD: 0.272, locale: 'en-AE' },
  SGD: { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', rateToUSD: 0.745, locale: 'en-SG' },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', rateToUSD: 0.0066, locale: 'ja-JP' },
};

export const CURRENCY_LIST: CurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'JPY'];

export function convertCurrency(amount: number, from: CurrencyCode, to: CurrencyCode): number {
  if (!Number.isFinite(amount)) return 0;
  if (from === to) return amount;
  const fromRate = CURRENCIES[from]?.rateToUSD ?? 1;
  const toRate = CURRENCIES[to]?.rateToUSD ?? 1;
  const usdValue = amount * fromRate;
  return Number((usdValue / toRate).toFixed(2));
}

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  options?: { compact?: boolean; showSign?: boolean }
): string {
  const meta = CURRENCIES[currency] || CURRENCIES.INR;
  const absVal = Math.abs(amount || 0);
  const formatted = new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
    maximumFractionDigits: currency === 'JPY' ? 0 : absVal >= 1000 ? 0 : 2,
    notation: options?.compact && absVal >= 100000 ? 'compact' : 'standard',
  }).format(absVal);

  if (amount < 0) return `-${formatted}`;
  if (options?.showSign && amount > 0) return `+${formatted}`;
  return formatted;
}
