// ============================================================
// BIST Analiz — Screener Page
// ============================================================

'use client';

import { useState, useCallback } from 'react';
import { ScreenerFilters } from '@/components/screener/ScreenerFilters';
import { ScreenerResults } from '@/components/screener/ScreenerResults';
import type { ScreenerFilter, Stock } from '@/lib/types';
import { ScanSearch } from 'lucide-react';

export default function ScreenerPage() {
  const [filters, setFilters] = useState<ScreenerFilter>({});
  const [results, setResults] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(false);

  const handleApply = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.sector) params.set('sector', filters.sector);
      if (filters.minPrice) params.set('minPrice', String(filters.minPrice));
      if (filters.maxPrice) params.set('maxPrice', String(filters.maxPrice));
      if (filters.minVolume) params.set('minVolume', String(filters.minVolume));
      if (filters.minChangePercent) params.set('minChangePercent', String(filters.minChangePercent));
      if (filters.maxChangePercent) params.set('maxChangePercent', String(filters.maxChangePercent));
      if (filters.sortBy) params.set('sortBy', filters.sortBy);
      if (filters.sortOrder) params.set('sortOrder', filters.sortOrder);

      const res = await fetch(`/api/screener?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setResults(data.data);
      }
    } catch (err) {
      console.error('Screener error:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const handleReset = useCallback(() => {
    setFilters({});
    setResults([]);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
          <ScanSearch className="h-6 w-6 text-blue-400" />
          Hisse Tarayıcı
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Kriterlerinize uygun hisse senetlerini filtreleyin
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <ScreenerFilters
          filters={filters}
          onFilterChange={setFilters}
          onApply={handleApply}
          onReset={handleReset}
        />

        <ScreenerResults stocks={results} loading={loading} />
      </div>
    </div>
  );
}
