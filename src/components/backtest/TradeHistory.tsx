// ============================================================
// BIST Analiz — TradeHistory Component
// ============================================================

'use client';

import { useState } from 'react';
import type { Trade } from '@/lib/types';
import { formatDate, formatCurrency, formatPercent, cn } from '@/lib/utils';

interface TradeHistoryProps {
  trades: Trade[];
}

export function TradeHistory({ trades }: TradeHistoryProps) {
  const [page, setPage] = useState(0);
  const perPage = 20;

  const totalPages = Math.ceil(trades.length / perPage);
  const paginatedTrades = trades.slice(page * perPage, (page + 1) * perPage);

  if (trades.length === 0) {
    return (
      <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-6 text-center">
        <p className="text-sm text-slate-500">İşlem bulunamadı</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/50">
      <div className="flex items-center justify-between border-b border-slate-800 p-4">
        <h3 className="text-sm font-semibold text-slate-200">
          İşlem Geçmişi ({trades.length} işlem)
        </h3>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <button
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="rounded px-2 py-1 hover:bg-slate-800 disabled:opacity-50"
          >
            ← Önceki
          </button>
          <span>{page + 1}/{totalPages}</span>
          <button
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
            className="rounded px-2 py-1 hover:bg-slate-800 disabled:opacity-50"
          >
            Sonraki →
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-xs text-slate-500">
              <th className="px-4 py-3 text-left font-medium">#</th>
              <th className="px-4 py-3 text-left font-medium">Giriş Tarihi</th>
              <th className="px-4 py-3 text-right font-medium">Giriş Fiyatı</th>
              <th className="px-4 py-3 text-left font-medium">Çıkış Tarihi</th>
              <th className="px-4 py-3 text-right font-medium">Çıkış Fiyatı</th>
              <th className="px-4 py-3 text-right font-medium">Kar/Zarar (%)</th>
              <th className="px-4 py-3 text-center font-medium">Çıkış Nedeni</th>
              <th className="px-4 py-3 text-center font-medium">Sonuç</th>
            </tr>
          </thead>
          <tbody>
            {paginatedTrades.map((trade, i) => (
              <tr
                key={i}
                className="border-b border-slate-800/50 transition-colors hover:bg-slate-800/30"
              >
                <td className="px-4 py-2.5 text-slate-500">{page * perPage + i + 1}</td>
                <td className="px-4 py-2.5 text-slate-300">{formatDate(trade.entryDate)}</td>
                <td className="px-4 py-2.5 text-right font-mono text-slate-300">
                  {formatCurrency(trade.entryPrice)}
                </td>
                <td className="px-4 py-2.5 text-slate-300">
                  {trade.exitDate ? formatDate(trade.exitDate) : '—'}
                </td>
                <td className="px-4 py-2.5 text-right font-mono text-slate-300">
                  {trade.exitPrice ? formatCurrency(trade.exitPrice) : '—'}
                </td>
                <td className={cn(
                  'px-4 py-2.5 text-right font-mono font-medium',
                  trade.profitLossPercent > 0 ? 'text-green-400' :
                  trade.profitLossPercent < 0 ? 'text-red-400' : 'text-slate-400'
                )}>
                  {formatPercent(trade.profitLossPercent)}
                </td>
                <td className="px-4 py-2.5 text-center">
                  <span className={cn(
                    'inline-block rounded px-2 py-0.5 text-xs font-medium',
                    trade.exitReason === 'TP' && 'bg-green-500/10 text-green-400',
                    trade.exitReason === 'SL' && 'bg-red-500/10 text-red-400',
                    trade.exitReason === 'Sinyal' && 'bg-blue-500/10 text-blue-400',
                    trade.exitReason === 'Acik' && 'bg-yellow-500/10 text-yellow-400',
                  )}>
                    {trade.exitReason}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-center">
                  <span className={cn(
                    'inline-block rounded px-2 py-0.5 text-xs font-medium',
                    trade.result === 'Kazanc' && 'bg-green-500/10 text-green-400',
                    trade.result === 'Kayip' && 'bg-red-500/10 text-red-400',
                  )}>
                    {trade.result}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
