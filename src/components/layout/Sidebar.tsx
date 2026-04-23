// ============================================================
// BIST Analiz — Sidebar Component
// ============================================================

'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  TrendingUp,
  FlaskConical,
  ScanSearch,
  GitCompareArrows,
  Search,
  X,
  Menu,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BIST_STOCKS } from '@/lib/constants';

const NAV_ITEMS = [
  { href: '/', label: 'Ana Sayfa', icon: LayoutDashboard },
  { href: '/stock/THYAO.IS', label: 'Hisse Detay', icon: TrendingUp },
  { href: '/backtest', label: 'Backtest', icon: FlaskConical },
  { href: '/screener', label: 'Tarayıcı', icon: ScanSearch },
  { href: '/compare', label: 'Karşılaştır', icon: GitCompareArrows },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ symbol: string; name: string }[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Search BIST stocks locally
  useEffect(() => {
    if (searchQuery.length < 1) {
      setSearchResults([]);
      return;
    }
    const q = searchQuery.toLowerCase();
    const results: { symbol: string; name: string }[] = [];
    for (const [symbol, name] of Object.entries(BIST_STOCKS)) {
      if (results.length >= 8) break;
      if (symbol.toLowerCase().includes(q) || name.toLowerCase().includes(q)) {
        results.push({ symbol, name });
      }
    }
    setSearchResults(results);
  }, [searchQuery]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">
          B
        </div>
        <span className="text-lg font-bold text-white">BIST Analiz</span>
      </div>

      {/* Search */}
      <div className="relative p-3" ref={searchRef}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Hisse ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800/50 py-2 pl-9 pr-8 text-sm text-slate-200 placeholder-slate-500 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
          {searchQuery && (
            <button
              onClick={() => { setSearchQuery(''); setSearchResults([]); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {/* Search Results Dropdown */}
        {searchFocused && searchResults.length > 0 && (
          <div className="absolute left-3 right-3 top-full z-50 mt-1 max-h-64 overflow-y-auto rounded-lg border border-slate-700 bg-slate-800 shadow-xl">
            {searchResults.map((result) => (
              <Link
                key={result.symbol}
                href={`/stock/${result.symbol}`}
                onClick={() => { setSearchQuery(''); setSearchFocused(false); }}
                className="flex items-center gap-3 px-3 py-2 text-sm transition-colors hover:bg-slate-700"
              >
                <span className="font-medium text-blue-400">{result.symbol.replace('.IS', '')}</span>
                <span className="text-slate-400">{result.name}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                active
                  ? 'bg-blue-600/20 text-blue-400'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
              {active && <ChevronRight className="ml-auto h-4 w-4" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-800 p-4">
        <p className="text-xs text-slate-500">
          BIST Analiz v1.0
        </p>
        <p className="text-xs text-slate-600">
          Borsa Istanbul Analiz Platformu
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-lg bg-slate-800 p-2 text-slate-400 shadow-lg md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 transform border-r border-slate-800 bg-slate-900 transition-transform duration-200 md:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute right-3 top-4 text-slate-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800 bg-slate-900 md:block">
        {sidebarContent}
      </aside>
    </>
  );
}
