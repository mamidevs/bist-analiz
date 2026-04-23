// ============================================================
// BIST Analiz — PriceDisplay Component
// ============================================================

'use client';

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { Stock } from '@/lib/types';
import { cn, formatCurrency, formatPercent, formatNumber } from '@/lib/utils';

interface PriceDisplayProps {
  stock: Stock;
  showDetails?: boolean;
}

export function PriceDisplay({ stock, showDetails = true }: PriceDisplayProps) {
  const isPositive = stock.changePercent > 0;
  const isNeutral = stock.changePercent === 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <span className="text-3xl font-bold text-white">
          {formatCurrency(stock.price)}
        </span>
        <div className={cn(
          'flex items-center gap-1 rounded-md px-2 py-1 text-sm font-medium',
          isPositive && 'bg-green-500/10 text-green-400',
          !isPositive && !isNeutral && 'bg-red-500/10 text-red-400',
          isNeutral && 'bg-slate-500/10 text-slate-400'
        )}>
          {isPositive && <TrendingUp className="h-4 w-4" />}
          {!isPositive && !isNeutral && <TrendingDown className="h-4 w-4" />}
          {isNeutral && <Minus className="h-4 w-4" />}
          <span>{formatPercent(stock.changePercent)}</span>
        </div>
      </div>

      {showDetails && (
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-400">
          <span>Değişim: <span className={cn(
            isPositive ? 'text-green-400' : isNeutral ? 'text-slate-400' : 'text-red-400'
          )}>{formatCurrency(stock.change)}</span></span>
          <span>Hacim: {formatNumber(stock.volume)}</span>
          {stock.marketCap && <span>Piyasa Değeri: {formatNumber(stock.marketCap)}</span>}
        </div>
      )}
    </div>
  );
}
