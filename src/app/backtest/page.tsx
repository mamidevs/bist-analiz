// ============================================================
// BIST Analiz — Backtest Page
// ============================================================

'use client';

import { useState, useCallback } from 'react';
import { BacktestForm } from '@/components/backtest/BacktestForm';
import { BacktestResults } from '@/components/backtest/BacktestResults';
import { TradeHistory } from '@/components/backtest/TradeHistory';
import { CandlestickChart } from '@/components/charts/CandlestickChart';
import { Loading } from '@/components/common/Loading';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import type { BacktestConfig, BacktestResult } from '@/lib/types';
import { DEFAULT_BACKTEST_CONFIG } from '@/lib/constants';
import { FlaskConical } from 'lucide-react';

export default function BacktestPage() {
  const [config, setConfig] = useState<BacktestConfig>({ ...DEFAULT_BACKTEST_CONFIG });
  const [result, setResult] = useState<BacktestResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/backtest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Backtest çalıştırılamadı');
      }

      setResult(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
    } finally {
      setLoading(false);
    }
  }, [config]);

  const handleReset = useCallback(() => {
    setConfig({ ...DEFAULT_BACKTEST_CONFIG });
    setResult(null);
    setError(null);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
          <FlaskConical className="h-6 w-6 text-blue-400" />
          Backtest
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Stratejilerinizi geçmiş veriler üzerinde test edin
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Form */}
        <BacktestForm
          config={config}
          onConfigChange={(update) => setConfig(prev => ({ ...prev, ...update }))}
          onSubmit={handleSubmit}
          loading={loading}
          onReset={handleReset}
        />

        {/* Results */}
        <div className="space-y-4">
          {loading && <Loading text="Backtest çalıştırılıyor..." />}

          {error && (
            <div className="rounded-lg border border-red-900/30 bg-red-950/20 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {result && (
            <>
              <BacktestResults result={result} />

              {/* Chart with trade markers */}
              {result.enrichedData.length > 0 && (
                <ErrorBoundary>
                  <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
                    <h3 className="mb-3 text-sm font-semibold text-slate-200">
                      İşlem İşaretli Grafik
                    </h3>
                    <CandlestickChart
                      data={result.enrichedData}
                      trades={result.trades}
                      height={450}
                    />
                  </div>
                </ErrorBoundary>
              )}

              <TradeHistory trades={result.trades} />
            </>
          )}

          {!result && !loading && !error && (
            <div className="flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/50 p-12">
              <div className="text-center">
                <FlaskConical className="mx-auto h-12 w-12 text-slate-700" />
                <p className="mt-3 text-sm text-slate-500">
                  Backtest ayarlarını yapılandırıp &quot;Çalıştır&quot; butonuna tıklayın
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
