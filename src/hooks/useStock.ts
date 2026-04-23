// ============================================================
// BIST Analiz — useStock Hook
// ============================================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Stock, OHLCVData, StockInfo, FinancialData, DividendData } from '@/lib/types';
import type { TimeframeKey } from '@/lib/types';

export function useStock(symbol: string | null) {
  const [stock, setStock] = useState<Stock | null>(null);
  const [chartData, setChartData] = useState<OHLCVData[]>([]);
  const [stockInfo, setStockInfo] = useState<StockInfo | null>(null);
  const [financials, setFinancials] = useState<FinancialData | null>(null);
  const [dividends, setDividends] = useState<DividendData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStockDetail = useCallback(async (sym: string) => {
    try {
      const res = await fetch(`/api/stock/${encodeURIComponent(sym)}`);
      if (!res.ok) throw new Error('Hisse detayı alınamadı');
      const data = await res.json();
      if (data.success) setStock(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
    }
  }, []);

  const fetchChartData = useCallback(async (sym: string, timeframe: TimeframeKey = '1d') => {
    setLoading(true);
    try {
      const res = await fetch(`/api/stock/${encodeURIComponent(sym)}/chart?timeframe=${timeframe}`);
      if (!res.ok) throw new Error('Grafik verisi alınamadı');
      const data = await res.json();
      if (data.success) setChartData(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStockInfo = useCallback(async (sym: string) => {
    try {
      const res = await fetch(`/api/stock/${encodeURIComponent(sym)}/info`);
      if (!res.ok) throw new Error('Şirket bilgisi alınamadı');
      const data = await res.json();
      if (data.success) setStockInfo(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
    }
  }, []);

  const fetchFinancials = useCallback(async (sym: string) => {
    try {
      const res = await fetch(`/api/stock/${encodeURIComponent(sym)}/financials`);
      if (!res.ok) throw new Error('Finansal veri alınamadı');
      const data = await res.json();
      if (data.success) setFinancials(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
    }
  }, []);

  const fetchDividends = useCallback(async (sym: string) => {
    try {
      const res = await fetch(`/api/stock/${encodeURIComponent(sym)}/dividends`);
      if (!res.ok) throw new Error('Temettü verisi alınamadı');
      const data = await res.json();
      if (data.success) setDividends(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
    }
  }, []);

  const fetchAll = useCallback(async (sym: string, timeframe: TimeframeKey = '1d') => {
    setLoading(true);
    setError(null);
    await Promise.allSettled([
      fetchStockDetail(sym),
      fetchChartData(sym, timeframe),
      fetchStockInfo(sym),
      fetchFinancials(sym),
      fetchDividends(sym),
    ]);
    setLoading(false);
  }, [fetchStockDetail, fetchChartData, fetchStockInfo, fetchFinancials, fetchDividends]);

  useEffect(() => {
    if (symbol) {
      fetchAll(symbol);
    }
  }, [symbol, fetchAll]);

  return {
    stock,
    chartData,
    stockInfo,
    financials,
    dividends,
    loading,
    error,
    refetch: () => symbol ? fetchAll(symbol) : Promise.resolve(),
    fetchChartData,
  };
}

export function useStockSearch() {
  const [results, setResults] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (query: string) => {
    if (query.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/stocks?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (data.success) setResults(data.data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return { results, loading, search };
}
