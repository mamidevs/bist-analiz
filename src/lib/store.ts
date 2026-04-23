// ============================================================
// BIST Analiz — Zustand Store
// ============================================================

import { create } from 'zustand';
import type {
  Stock,
  OHLCVData,
  BacktestConfig,
  BacktestResult,
  ScreenerFilter,
  IndicatorType,
  StrategyType,
  TimeframeKey,
} from './types';
import { DEFAULT_BACKTEST_CONFIG } from './constants';

// ============================================================
// App Store
// ============================================================

interface AppState {
  // Sidebar
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Search
  searchQuery: string;
  searchResults: Stock[];
  searchLoading: boolean;
  setSearchQuery: (query: string) => void;
  setSearchResults: (results: Stock[]) => void;
  setSearchLoading: (loading: boolean) => void;

  // Selected stock
  selectedStock: Stock | null;
  setSelectedStock: (stock: Stock | null) => void;

  // Chart data
  chartData: OHLCVData[];
  chartLoading: boolean;
  chartTimeframe: TimeframeKey;
  setChartData: (data: OHLCVData[]) => void;
  setChartLoading: (loading: boolean) => void;
  setChartTimeframe: (tf: TimeframeKey) => void;

  // Backtest
  backtestConfig: BacktestConfig;
  backtestResult: BacktestResult | null;
  backtestLoading: boolean;
  setBacktestConfig: (config: Partial<BacktestConfig>) => void;
  setBacktestResult: (result: BacktestResult | null) => void;
  setBacktestLoading: (loading: boolean) => void;
  resetBacktestConfig: () => void;

  // Screener
  screenerFilters: ScreenerFilter;
  screenerResults: Stock[];
  screenerLoading: boolean;
  setScreenerFilters: (filters: Partial<ScreenerFilter>) => void;
  setScreenerResults: (results: Stock[]) => void;
  setScreenerLoading: (loading: boolean) => void;

  // Compare
  compareSymbols: string[];
  setCompareSymbols: (symbols: string[]) => void;
  addCompareSymbol: (symbol: string) => void;
  removeCompareSymbol: (symbol: string) => void;

  // Indicator overlay
  activeIndicators: IndicatorType[];
  indicatorParams: Record<string, Record<string, number>>;
  setActiveIndicators: (indicators: IndicatorType[]) => void;
  toggleIndicator: (indicator: IndicatorType) => void;
  setIndicatorParams: (indicator: IndicatorType, params: Record<string, number>) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Sidebar
  sidebarOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  // Search
  searchQuery: '',
  searchResults: [],
  searchLoading: false,
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSearchResults: (results) => set({ searchResults: results }),
  setSearchLoading: (loading) => set({ searchLoading: loading }),

  // Selected stock
  selectedStock: null,
  setSelectedStock: (stock) => set({ selectedStock: stock }),

  // Chart data
  chartData: [],
  chartLoading: false,
  chartTimeframe: '1d',
  setChartData: (data) => set({ chartData: data }),
  setChartLoading: (loading) => set({ chartLoading: loading }),
  setChartTimeframe: (tf) => set({ chartTimeframe: tf }),

  // Backtest
  backtestConfig: { ...DEFAULT_BACKTEST_CONFIG },
  backtestResult: null,
  backtestLoading: false,
  setBacktestConfig: (config) =>
    set((state) => ({
      backtestConfig: { ...state.backtestConfig, ...config },
    })),
  setBacktestResult: (result) => set({ backtestResult: result }),
  setBacktestLoading: (loading) => set({ backtestLoading: loading }),
  resetBacktestConfig: () => set({ backtestConfig: { ...DEFAULT_BACKTEST_CONFIG }, backtestResult: null }),

  // Screener
  screenerFilters: {},
  screenerResults: [],
  screenerLoading: false,
  setScreenerFilters: (filters) =>
    set((state) => ({
      screenerFilters: { ...state.screenerFilters, ...filters },
    })),
  setScreenerResults: (results) => set({ screenerResults: results }),
  setScreenerLoading: (loading) => set({ screenerLoading: loading }),

  // Compare
  compareSymbols: [],
  setCompareSymbols: (symbols) => set({ compareSymbols: symbols }),
  addCompareSymbol: (symbol) =>
    set((state) => ({
      compareSymbols: state.compareSymbols.includes(symbol)
        ? state.compareSymbols
        : [...state.compareSymbols, symbol],
    })),
  removeCompareSymbol: (symbol) =>
    set((state) => ({
      compareSymbols: state.compareSymbols.filter((s) => s !== symbol),
    })),

  // Indicator overlay
  activeIndicators: [],
  indicatorParams: {},
  setActiveIndicators: (indicators) => set({ activeIndicators: indicators }),
  toggleIndicator: (indicator) =>
    set((state) => ({
      activeIndicators: state.activeIndicators.includes(indicator)
        ? state.activeIndicators.filter((i) => i !== indicator)
        : [...state.activeIndicators, indicator],
    })),
  setIndicatorParams: (indicator, params) =>
    set((state) => ({
      indicatorParams: { ...state.indicatorParams, [indicator]: params },
    })),
}));
