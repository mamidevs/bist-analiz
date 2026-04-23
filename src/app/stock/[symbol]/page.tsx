// ============================================================
// BIST Analiz — Stock Detail Page
// ============================================================

'use client';

import { use, useState, useEffect } from 'react';
import { useStock } from '@/hooks/useStock';
import { CandlestickChart } from '@/components/charts/CandlestickChart';
import { PriceDisplay } from '@/components/stock/PriceDisplay';
import { Loading } from '@/components/common/Loading';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import type { TimeframeKey, LRCData, SMAData, EMAData, BollingerBandsData } from '@/lib/types';
import { TIMEFRAMES, CHART_COLORS } from '@/lib/constants';
import { calculateLRC, calculateSMA, calculateEMA, calculateBollingerBands } from '@/lib/indicators';
import { formatDate, cleanSymbol, cn } from '@/lib/utils';
import { Info, DollarSign, BarChart3, FileText } from 'lucide-react';

type PageProps = { params: Promise<{ symbol: string }> };

export default function StockDetailPage({ params }: PageProps) {
  const { symbol } = use(params);
  const decodedSymbol = decodeURIComponent(symbol);
  const { stock, chartData, stockInfo, loading, fetchChartData } = useStock(decodedSymbol);
  const [timeframe, setTimeframe] = useState<TimeframeKey>('1d');
  const [showLRC, setShowLRC] = useState(false);
  const [showSMA, setShowSMA] = useState(false);
  const [showEMA, setShowEMA] = useState(false);
  const [showBB, setShowBB] = useState(false);

  // Calculate indicator overlays
  const lrcData: LRCData[] = showLRC && chartData.length > 0
    ? calculateLRC(chartData, { lrc_len_high: 292, lrc_len_low: 292 })
    : [];

  const smaResult = showSMA && chartData.length > 0
    ? calculateSMA(chartData, { fastPeriod: 20, slowPeriod: 50 })
    : null;

  const emaResult = showEMA && chartData.length > 0
    ? calculateEMA(chartData, { fastPeriod: 12, slowPeriod: 26 })
    : null;

  const bbResult = showBB && chartData.length > 0
    ? calculateBollingerBands(chartData, { period: 20, stdDev: 2 })
    : null;

  useEffect(() => {
    fetchChartData(decodedSymbol, timeframe);
  }, [timeframe, decodedSymbol, fetchChartData]);

  if (loading && chartData.length === 0) {
    return <Loading text="Hisse verileri yükleniyor..." />;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">
              {cleanSymbol(decodedSymbol)}
            </h1>
            {stock && <PriceDisplay stock={stock} showDetails={false} />}
          </div>
          {stock && (
            <p className="mt-1 text-sm text-slate-400">{stock.name}</p>
          )}
        </div>
      </div>

      {/* Timeframe & Indicator toggles */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Timeframes */}
        <div className="flex gap-1 rounded-lg bg-slate-800/50 p-1">
          {(Object.entries(TIMEFRAMES) as [TimeframeKey, string][]).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTimeframe(key)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                timeframe === key
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Indicator toggles */}
        <div className="flex gap-1 rounded-lg bg-slate-800/50 p-1">
          <button
            onClick={() => setShowLRC(!showLRC)}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
              showLRC ? 'bg-blue-500/20 text-blue-400' : 'text-slate-400 hover:text-white'
            )}
          >
            LRC
          </button>
          <button
            onClick={() => setShowSMA(!showSMA)}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
              showSMA ? 'bg-yellow-500/20 text-yellow-400' : 'text-slate-400 hover:text-white'
            )}
          >
            SMA
          </button>
          <button
            onClick={() => setShowEMA(!showEMA)}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
              showEMA ? 'bg-pink-500/20 text-pink-400' : 'text-slate-400 hover:text-white'
            )}
          >
            EMA
          </button>
          <button
            onClick={() => setShowBB(!showBB)}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
              showBB ? 'bg-purple-500/20 text-purple-400' : 'text-slate-400 hover:text-white'
            )}
          >
            BB
          </button>
        </div>
      </div>

      {/* Chart */}
      <ErrorBoundary>
        <CandlestickChart
          data={chartData}
          lrcData={lrcData.length > 0 ? lrcData : undefined}
          smaData={smaResult?.smaData}
          emaData={emaResult?.emaData}
          bbData={bbResult?.bbData}
          height={550}
        />
      </ErrorBoundary>

      {/* Company Info */}
      {stockInfo && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <Info className="h-4 w-4 text-blue-400" />
              Şirket Bilgisi
            </h3>
            <div className="mt-3 space-y-2 text-sm">
              {stockInfo.sector && <InfoRow label="Sektör" value={stockInfo.sector} />}
              {stockInfo.industry && <InfoRow label="Endüstri" value={stockInfo.industry} />}
              {stockInfo.employees && <InfoRow label="Çalışan Sayısı" value={stockInfo.employees.toLocaleString('tr-TR')} />}
              {stockInfo.website && (
                <InfoRow label="Web Sitesi">
                  <a href={stockInfo.website} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                    {stockInfo.website}
                  </a>
                </InfoRow>
              )}
            </div>
            {stockInfo.longBusinessSummary && (
              <p className="mt-3 text-xs leading-relaxed text-slate-500 line-clamp-4">
                {stockInfo.longBusinessSummary}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <DollarSign className="h-4 w-4 text-green-400" />
              Finansal Metrikler
            </h3>
            <div className="mt-3 space-y-2 text-sm">
              {stockInfo.peRatio && <InfoRow label="F/K Oranı" value={stockInfo.peRatio.toFixed(2)} />}
              {stockInfo.eps && <InfoRow label="Hisse Başı Kazanç" value={`₺${stockInfo.eps.toFixed(2)}`} />}
              {stockInfo.marketCap && <InfoRow label="Piyasa Değeri" value={`${(stockInfo.marketCap / 1e9).toFixed(2)}B`} />}
              {stockInfo.dividendYield && <InfoRow label="Temettü Verimi" value={`${(stockInfo.dividendYield * 100).toFixed(2)}%`} />}
              {stockInfo.beta && <InfoRow label="Beta" value={stockInfo.beta.toFixed(2)} />}
              {stockInfo.fiftyTwoWeekHigh && <InfoRow label="52 Hafta Yüksek" value={`₺${stockInfo.fiftyTwoWeekHigh.toFixed(2)}`} />}
              {stockInfo.fiftyTwoWeekLow && <InfoRow label="52 Hafta Düşük" value={`₺${stockInfo.fiftyTwoWeekLow.toFixed(2)}`} />}
              {stockInfo.priceToBook && <InfoRow label="FD/FV" value={stockInfo.priceToBook.toFixed(2)} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-500">{label}</span>
      {children || <span className="font-medium text-slate-300">{value}</span>}
    </div>
  );
}
