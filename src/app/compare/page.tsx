// ============================================================
// BIST Analiz — Compare Page
// ============================================================

'use client';

import { useState, useCallback, useEffect } from 'react';
import { BIST_STOCKS } from '@/lib/constants';
import { cleanSymbol, cn } from '@/lib/utils';
import { GitCompareArrows, Plus, X, TrendingUp, TrendingDown } from 'lucide-react';
import type { Stock } from '@/lib/types';

export default function ComparePage() {
  const [selectedSymbols, setSelectedSymbols] = useState<string[]>(['THYAO.IS', 'GARAN.IS']);
  const [addInput, setAddInput] = useState('');
  const [searchResults, setSearchResults] = useState<{ symbol: string; name: string }[]>([]);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(false);

  // Search for stocks to add
  useEffect(() => {
    if (addInput.length < 1) {
      setSearchResults([]);
      return;
    }
    const q = addInput.toLowerCase();
    const results: { symbol: string; name: string }[] = [];
    for (const [symbol, name] of Object.entries(BIST_STOCKS)) {
      if (results.length >= 5) break;
      if (
        (symbol.toLowerCase().includes(q) || name.toLowerCase().includes(q)) &&
        !selectedSymbols.includes(symbol)
      ) {
        results.push({ symbol, name });
      }
    }
    setSearchResults(results);
  }, [addInput, selectedSymbols]);

  // Fetch stock details for comparison
  useEffect(() => {
    async function fetchStocks() {
      if (selectedSymbols.length === 0) {
        setStocks([]);
        return;
      }
      setLoading(true);
      try {
        const promises = selectedSymbols.map(async (symbol) => {
          const res = await fetch(`/api/stock/${encodeURIComponent(symbol)}`);
          const data = await res.json();
          return data.success ? data.data : null;
        });
        const results = await Promise.allSettled(promises);
        const validStocks = results
          .filter((r): r is PromiseFulfilledResult<Stock> => r.status === 'fulfilled' && r.value !== null)
          .map(r => r.value);
        setStocks(validStocks);
      } catch {
        setStocks([]);
      } finally {
        setLoading(false);
      }
    }
    fetchStocks();
  }, [selectedSymbols]);

  const addSymbol = (symbol: string) => {
    if (!selectedSymbols.includes(symbol) && selectedSymbols.length < 6) {
      setSelectedSymbols([...selectedSymbols, symbol]);
    }
    setAddInput('');
  };

  const removeSymbol = (symbol: string) => {
    setSelectedSymbols(selectedSymbols.filter(s => s !== symbol));
  };

  const metrics: { key: keyof Stock; label: string; format: (v: number) => string }[] = [
    { key: 'price', label: 'Fiyat', format: (v) => `₺${v.toFixed(2)}` },
    { key: 'changePercent', label: 'Değişim (%)', format: (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%` },
    { key: 'volume', label: 'Hacim', format: (v) => v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v.toLocaleString('tr-TR') },
    { key: 'marketCap', label: 'Piyasa Değeri', format: (v) => v ? `${(v / 1e9).toFixed(2)}B` : '—' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
          <GitCompareArrows className="h-6 w-6 text-blue-400" />
          Karşılaştır
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Hisse senetlerini yan yana karşılaştırın
        </p>
      </div>

      {/* Add Symbol */}
      <div className="flex flex-wrap items-center gap-2">
        {selectedSymbols.map(symbol => (
          <span
            key={symbol}
            className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-sm text-slate-200"
          >
            <span className="font-medium text-blue-400">{cleanSymbol(symbol)}</span>
            <span className="text-slate-500">{BIST_STOCKS[symbol as keyof typeof BIST_STOCKS]}</span>
            <button onClick={() => removeSymbol(symbol)} className="text-slate-500 hover:text-red-400">
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}

        {selectedSymbols.length < 6 && (
          <div className="relative">
            <div className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-1.5">
              <Plus className="h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={addInput}
                onChange={(e) => setAddInput(e.target.value)}
                placeholder="Hisse ekle..."
                className="w-32 bg-transparent text-sm text-slate-200 outline-none placeholder-slate-500"
              />
            </div>
            {searchResults.length > 0 && (
              <div className="absolute left-0 top-full z-50 mt-1 w-64 rounded-lg border border-slate-700 bg-slate-800 shadow-xl">
                {searchResults.map(r => (
                  <button
                    key={r.symbol}
                    onClick={() => addSymbol(r.symbol)}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-700"
                  >
                    <span className="font-medium text-blue-400">{cleanSymbol(r.symbol)}</span>
                    <span className="text-slate-400">{r.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Comparison Table */}
      {stocks.length > 0 ? (
        <div className="rounded-lg border border-slate-800 bg-slate-900/50 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500">Metrik</th>
                {stocks.map(s => (
                  <th key={s.symbol} className="px-4 py-3 text-center text-xs font-medium text-slate-300">
                    {cleanSymbol(s.symbol)}
                    <br />
                    <span className="text-[10px] text-slate-500">{s.name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {metrics.map(metric => (
                <tr key={metric.key} className="border-b border-slate-800/50">
                  <td className="px-4 py-2.5 text-slate-400">{metric.label}</td>
                  {stocks.map(s => (
                    <td key={s.symbol} className="px-4 py-2.5 text-center font-mono">
                      <span className={cn(
                        metric.key === 'changePercent' && (
                          s[metric.key] > 0 ? 'text-green-400' :
                          s[metric.key] < 0 ? 'text-red-400' : 'text-slate-400'
                        ),
                        metric.key !== 'changePercent' && 'text-slate-200'
                      )}>
                        {metric.format(s[metric.key] as number)}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-b border-slate-800/50">
                <td className="px-4 py-2.5 text-slate-400">Sektör</td>
                {stocks.map(s => (
                  <td key={s.symbol} className="px-4 py-2.5 text-center">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
                      {s.sector}
                    </span>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/50 p-12">
          <p className="text-sm text-slate-500">
            Karşılaştırma için en az 2 hisse senedi ekleyin
          </p>
        </div>
      )}
    </div>
  );
}
