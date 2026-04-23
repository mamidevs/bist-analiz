// ============================================================
// BIST Analiz — Dashboard Page
// ============================================================

'use client';

import { useState, useEffect } from 'react';
import { StockCard } from '@/components/stock/StockCard';
import { StockSearch } from '@/components/stock/StockSearch';
import { CardSkeleton } from '@/components/common/Loading';
import type { Stock } from '@/lib/types';
import { BIST_STOCKS, SYMBOL_SECTORS } from '@/lib/constants';
import { TrendingUp, TrendingDown, BarChart3, Activity } from 'lucide-react';

export default function DashboardPage() {
  const [topGainers, setTopGainers] = useState<Stock[]>([]);
  const [topLosers, setTopLosers] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const res = await fetch('/api/stocks');
        const data = await res.json();
        if (data.success) {
          const stocks: Stock[] = data.data;
          const gainers = [...stocks]
            .filter(s => s.changePercent > 0)
            .sort((a, b) => b.changePercent - a.changePercent)
            .slice(0, 6);
          const losers = [...stocks]
            .filter(s => s.changePercent < 0)
            .sort((a, b) => a.changePercent - b.changePercent)
            .slice(0, 6);
          setTopGainers(gainers);
          setTopLosers(losers);
        }
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  const totalStocks = Object.keys(BIST_STOCKS).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Ana Sayfa</h1>
          <p className="mt-1 text-sm text-slate-400">
            Borsa Istanbul analiz platformuna hoş geldiniz
          </p>
        </div>
        <div className="w-full md:w-80">
          <StockSearch />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-blue-400" />
            <span className="text-xs text-slate-400">Toplam Hisse</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-white">{totalStocks}</p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-green-400" />
            <span className="text-xs text-slate-400">Yükselen</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-green-400">{topGainers.length}</p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
          <div className="flex items-center gap-2">
            <TrendingDown className="h-4 w-4 text-red-400" />
            <span className="text-xs text-slate-400">Düşen</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-red-400">{topLosers.length}</p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-purple-400" />
            <span className="text-xs text-slate-400">Platform</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-white">v1.0</p>
        </div>
      </div>

      {/* Top Gainers */}
      <div>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-200">
          <TrendingUp className="h-5 w-5 text-green-400" />
          En Çok Yükselenler
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            topGainers.map(stock => <StockCard key={stock.symbol} stock={stock} />)
          )}
        </div>
      </div>

      {/* Top Losers */}
      <div>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-200">
          <TrendingDown className="h-5 w-5 text-red-400" />
          En Çok Düşenler
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            topLosers.map(stock => <StockCard key={stock.symbol} stock={stock} />)
          )}
        </div>
      </div>
    </div>
  );
}
