// ============================================================
// BIST Analiz — StockCard Component
// ============================================================

'use client';

import Link from 'next/link';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { Stock } from '@/lib/types';
import { cn, formatCurrency, formatPercent, formatVolume, cleanSymbol } from '@/lib/utils';

interface StockCardProps {
  stock: Stock;
}

export function StockCard({ stock }: StockCardProps) {
  const isPositive = stock.changePercent >= 0;

  return (
    <Link
      href={`/stock/${stock.symbol}`}
      className="group block rounded-lg border border-slate-800 bg-slate-900/50 p-4 transition-all hover:border-slate-700 hover:bg-slate-800/50"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-100">
              {cleanSymbol(stock.symbol)}
            </span>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
              {stock.sector}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 line-clamp-1">{stock.name}</p>
        </div>
        <div className={cn(
          'flex h-8 w-8 items-center justify-center rounded-full',
          isPositive ? 'bg-green-500/10' : 'bg-red-500/10'
        )}>
          {isPositive ? (
            <TrendingUp className="h-4 w-4 text-green-400" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-400" />
          )}
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between">
        <span className="text-lg font-semibold text-slate-100">
          {formatCurrency(stock.price)}
        </span>
        <div className="text-right">
          <div className={cn(
            'text-sm font-medium',
            isPositive ? 'text-green-400' : 'text-red-400'
          )}>
            {formatPercent(stock.changePercent)}
          </div>
          <div className="text-[10px] text-slate-500">
            Hacim: {formatVolume(stock.volume)}
          </div>
        </div>
      </div>
    </Link>
  );
}
