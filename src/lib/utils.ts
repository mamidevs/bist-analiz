// ============================================================
// BIST Analiz — Utility Functions
// ============================================================

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge Tailwind classes with clsx */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Format number as Turkish currency (TRY) */
export function formatCurrency(value: number | undefined | null, decimals: number = 2): string {
  if (value == null || isNaN(value)) return '₺—';
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/** Format number as USD currency */
export function formatUSD(value: number | undefined | null, decimals: number = 2): string {
  if (value == null || isNaN(value)) return '$—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/** Format percentage */
export function formatPercent(value: number | undefined | null, decimals: number = 2): string {
  if (value == null || isNaN(value)) return '%—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

/** Format large numbers (e.g., market cap) */
export function formatNumber(value: number | undefined | null, decimals: number = 2): string {
  if (value == null || isNaN(value)) return '—';

  if (Math.abs(value) >= 1e12) return `${(value / 1e12).toFixed(decimals)}T`;
  if (Math.abs(value) >= 1e9) return `${(value / 1e9).toFixed(decimals)}B`;
  if (Math.abs(value) >= 1e6) return `${(value / 1e6).toFixed(decimals)}M`;
  if (Math.abs(value) >= 1e3) return `${(value / 1e3).toFixed(decimals)}K`;

  return value.toFixed(decimals);
}

/** Format volume */
export function formatVolume(value: number | undefined | null): string {
  return formatNumber(value, 1);
}

/** Format date in Turkish locale */
export function formatDate(date: string | Date, format: 'short' | 'long' | 'full' = 'short'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '—';

  const optionsMap: Record<string, Intl.DateTimeFormatOptions> = {
    short: { year: 'numeric', month: '2-digit', day: '2-digit' },
    long: { year: 'numeric', month: 'long', day: 'numeric' },
    full: { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' },
  };

  const options = optionsMap[format];

  return new Intl.DateTimeFormat('tr-TR', options).format(d);
}

/** Format date as ISO (YYYY-MM-DD) */
export function formatISODate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
}

/** Get stock name from symbol */
export function getStockName(symbol: string): string {
  // Re-exported from constants, call sites should import directly
  return symbol;
}

/** Get stock symbol without .IS suffix */
export function cleanSymbol(symbol: string): string {
  return symbol.replace('.IS', '');
}

/** Generate breadcrumb path segments */
export function generateBreadcrumbs(pathname: string): { label: string; href: string }[] {
  const segments = pathname.split('/').filter(Boolean);
  const crumbs: { label: string; href: string }[] = [
    { label: 'Ana Sayfa', href: '/' },
  ];

  const labelMap: Record<string, string> = {
    stock: 'Hisse',
    backtest: 'Backtest',
    screener: 'Tarayici',
    compare: 'Karsilastir',
  };

  let currentPath = '';
  for (const segment of segments) {
    currentPath += `/${segment}`;
    const label = labelMap[segment] || segment;
    crumbs.push({ label, href: currentPath });
  }

  return crumbs;
}

/** Debounce function */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/** Clamp a number between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Calculate percentage change */
export function percentChange(oldValue: number, newValue: number): number {
  if (oldValue === 0) return 0;
  return ((newValue - oldValue) / oldValue) * 100;
}

/** Get color class for positive/negative values */
export function getValueColor(value: number): string {
  if (value > 0) return 'text-green-400';
  if (value < 0) return 'text-red-400';
  return 'text-slate-400';
}

/** Get background color class for positive/negative values */
export function getValueBgColor(value: number): string {
  if (value > 0) return 'bg-green-400/10 text-green-400';
  if (value < 0) return 'bg-red-400/10 text-red-400';
  return 'bg-slate-400/10 text-slate-400';
}

/** Sleep utility */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
