// ============================================================
// BIST Analiz — useBacktest Hook
// ============================================================

'use client';

import { useState, useCallback } from 'react';
import type { BacktestConfig, BacktestResult } from '@/lib/types';

export function useBacktest() {
  const [result, setResult] = useState<BacktestResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runBacktest = useCallback(async (config: BacktestConfig) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/backtest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Backtest çalıştırılamadı');
      }

      const data = await res.json();
      if (data.success) {
        setResult(data.data);
      } else {
        throw new Error(data.error || 'Backtest hatası');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setLoading(false);
  }, []);

  return {
    result,
    loading,
    error,
    runBacktest,
    reset,
  };
}
