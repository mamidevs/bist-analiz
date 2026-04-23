// ============================================================
// BIST Analiz — ScreenerResults Component
// ============================================================

'use client';

import Link from 'next/link';
import type { Stock } from '@/lib/types';
import { formatCurrency, formatPercent, formatNumber, cleanSymbol, cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface ScreenerResultsProps {
  stocks: Stock[];
  loading: boolean;
}

export function ScreenerResults({ stocks, loading }: ScreenerResultsProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/50 p-12">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-blue-500" />
          <p className="mt-3 text-sm text-slate-400">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (stocks.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/50 p-12">
        <p className="text-sm text-slate-500">Sonuç bulunamadı</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/50">
      <div className="border-b border-slate-800 p-4">
        <h3 className="text-sm font-semibold text-slate-200">
          Sonuçlar ({stocks.length} hisse)
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-xs text-slate-500">
              <th className="px-4 py-3 text-left font-medium">Sembol</th>
              <th className="px-4 py-3 text-left font-medium">İsim</th>
              <th className="px-4 py-3 text-left font-medium">Sektör</th>
              <th className="px-4 py-3 text-right font-medium">Fiyat</th>
              <th className="px-4 py-3 text-right font-medium">Değişim (%)</th>
              <th className="px-4 py-3 text-right font-medium">Hacim</th>
              <th className="px-4 py-3 text-right font-medium">Piyasa Değeri</th>
            </tr>
          </thead>
          <tbody>
            {stocks.map((stock) => {
              const isPositive = stock.changePercent >= 0;
              return (
                <tr
                  key={stock.symbol}
                  className="border-b border-slate-800/50 transition-colors hover:bg-slate-800/30"
                >
                  <td className="px-4 py-2.5">
                    <Link
                      href={`/stock/${stock.symbol}`}
                      className="font-medium text-blue-400 hover:text-blue-300"
                    >
                      {cleanSymbol(stock.symbol)}
                    </Link>
                  </td>
                  <td className="max-w-[200px] truncate px-4 py-2.5 text-slate-300">
                    {stock.name}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                      {stock.sector}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-200">
                    {formatCurrency(stock.price)}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <span className={cn(
                      'flex items-center justify-end gap-1 font-mono font-medium',
                      isPositive ? 'text-green-400' : 'text-red-400'
                    )}>
                      {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                      {formatPercent(stock.changePercent)}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-400">
                    {formatNumber(stock.volume)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-400">
                    {stock.marketCap ? formatNumber(stock.marketCap) : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
