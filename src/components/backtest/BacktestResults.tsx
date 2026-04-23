// ============================================================
// BIST Analiz — BacktestResults Component
// ============================================================

'use client';

import type { BacktestResult } from '@/lib/types';
import { formatPercent, formatNumber } from '@/lib/utils';
import { EquityCurveChart, DrawdownChart, WinLossPieChart, TradeReturnChart } from '@/components/charts/MetricsChart';
import { cn } from '@/lib/utils';

interface BacktestResultsProps {
  result: BacktestResult;
}

export function BacktestResults({ result }: BacktestResultsProps) {
  const { metrics, trades, equityCurve } = result;

  return (
    <div className="space-y-4">
      {/* Metrics Cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5">
        <MetricCard
          label="Toplam İşlem"
          value={metrics.totalTrades.toString()}
        />
        <MetricCard
          label="Kazanma Oranı"
          value={`${metrics.winRate}%`}
          color={metrics.winRate >= 50 ? 'green' : 'red'}
        />
        <MetricCard
          label="Toplam Getiri"
          value={formatPercent(metrics.totalReturn)}
          color={metrics.totalReturn >= 0 ? 'green' : 'red'}
        />
        <MetricCard
          label="Ort. Getiri"
          value={formatPercent(metrics.averageReturn)}
          color={metrics.averageReturn >= 0 ? 'green' : 'red'}
        />
        <MetricCard
          label="Maks. Drawdown"
          value={formatPercent(metrics.maxDrawdown)}
          color="red"
        />
        <MetricCard
          label="Kazanan"
          value={metrics.winningTrades.toString()}
          color="green"
        />
        <MetricCard
          label="Kaybeden"
          value={metrics.losingTrades.toString()}
          color="red"
        />
        <MetricCard
          label="Ort. Kazanç"
          value={formatPercent(metrics.averageWin)}
          color="green"
        />
        <MetricCard
          label="Ort. Kayıp"
          value={formatPercent(metrics.averageLoss)}
          color="red"
        />
        <MetricCard
          label="Kar Faktörü"
          value={typeof metrics.profitFactor === 'number' ? metrics.profitFactor.toString() : metrics.profitFactor}
          color={typeof metrics.profitFactor === 'number' && metrics.profitFactor >= 1 ? 'green' : 'red'}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <EquityCurveChart data={equityCurve} />
        <DrawdownChart data={equityCurve} />
        <WinLossPieChart trades={trades} />
        <TradeReturnChart trades={trades} />
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: 'green' | 'red';
}) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3">
      <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
      <p className={cn(
        'mt-1 text-lg font-semibold',
        color === 'green' && 'text-green-400',
        color === 'red' && 'text-red-400',
        !color && 'text-slate-100'
      )}>
        {value}
      </p>
    </div>
  );
}
