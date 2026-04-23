// ============================================================
// BIST Analiz — Yahoo Finance Wrapper
// Uses yahoo-finance2 for data fetching with caching
// ============================================================

import yahooFinance from 'yahoo-finance2';
import type { OHLCVData, StockInfo, FinancialData, DividendData, Stock } from './types';
import { BIST_STOCKS, SYMBOL_SECTORS, YAHOO_INTERVALS, YAHOO_PERIODS } from './constants';
import type { TimeframeKey } from './types';

// ============================================================
// In-memory cache
// ============================================================

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const cache = new Map<string, CacheEntry<unknown>>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) {
    return entry.data as T;
  }
  if (entry) cache.delete(key);
  return null;
}

function setCache<T>(key: string, data: T): T {
  cache.set(key, { data, timestamp: Date.now() });
  return data;
}

// ============================================================
// Stock Data (OHLCV)
// ============================================================

export async function getStockData(
  symbol: string,
  timeframe: TimeframeKey = '1d'
): Promise<OHLCVData[]> {
  const cacheKey = `ohlcv_${symbol}_${timeframe}`;
  const cached = getCached<OHLCVData[]>(cacheKey);
  if (cached) return cached;

  const interval = YAHOO_INTERVALS[timeframe];
  const period = YAHOO_PERIODS[timeframe];

  const result = await yahooFinance.historical(symbol, {
    period1: period === 'max' ? '1900-01-01' : period,
    interval,
  }) as Array<{ date: Date; open: number | null; high: number | null; low: number | null; close: number | null; volume: number | null }>;

  const data: OHLCVData[] = result.map((row) => ({
    date: row.date.toISOString().split('T')[0],
    open: row.open ?? 0,
    high: row.high ?? 0,
    low: row.low ?? 0,
    close: row.close ?? 0,
    volume: row.volume ?? 0,
  }));

  return setCache(cacheKey, data);
}

// ============================================================
// Stock Detail (current price, change, etc.)
// ============================================================

export async function getStockDetail(symbol: string): Promise<Stock> {
  const cacheKey = `detail_${symbol}`;
  const cached = getCached<Stock>(cacheKey);
  if (cached) return cached;

    const quote = await yahooFinance.quote(symbol) as Record<string, unknown>;
    const name = BIST_STOCKS[symbol] || symbol;

    const stock: Stock = {
      symbol,
      name,
      sector: SYMBOL_SECTORS[symbol] || 'Diger',
      price: (quote.regularMarketPrice as number) ?? 0,
      change: (quote.regularMarketChange as number) ?? 0,
      changePercent: (quote.regularMarketChangePercent as number) ?? 0,
      volume: (quote.regularMarketVolume as number) ?? 0,
      marketCap: quote.marketCap as number | undefined,
      currency: (quote.currency as string) || 'TRY',
    };

  return setCache(cacheKey, stock);
}

// ============================================================
// Stock Info (company details)
// ============================================================

interface QuoteSummaryResult {
  summaryProfile?: Record<string, unknown>;
  summaryDetail?: Record<string, unknown>;
  defaultKeyStatistics?: Record<string, unknown>;
  financialData?: Record<string, unknown>;
  price?: Record<string, unknown>;
}

export async function getStockInfo(symbol: string): Promise<StockInfo> {
  const cacheKey = `info_${symbol}`;
  const cached = getCached<StockInfo>(cacheKey);
  if (cached) return cached;

  const result = await yahooFinance.quoteSummary(symbol, {
    modules: ['price', 'summaryDetail', 'defaultKeyStatistics', 'financialData', 'summaryProfile'],
  }) as unknown as QuoteSummaryResult;

  const profile = result.summaryProfile || {};
  const detail = result.summaryDetail || {};
  const stats = result.defaultKeyStatistics || {};
  const financial = result.financialData || {};
  const price = result.price || {};

  const info: StockInfo = {
    symbol,
    name: (price.shortName as string) || BIST_STOCKS[symbol as keyof typeof BIST_STOCKS] || symbol,
    description: (profile.longBusinessSummary as string) || '',
    sector: (profile.sector as string) || SYMBOL_SECTORS[symbol as keyof typeof SYMBOL_SECTORS] || '',
    industry: (profile.industry as string) || '',
    country: 'Turkey',
    exchange: 'IST',
    marketCap: price.marketCap as number | undefined,
    peRatio: detail.trailingPE as number | undefined,
    eps: stats.trailingEps as number | undefined,
    dividendYield: (detail.dividendYield as number | undefined),
    beta: (stats.beta as number | undefined),
    fiftyTwoWeekHigh: detail.fiftyTwoWeekHigh as number | undefined,
    fiftyTwoWeekLow: detail.fiftyTwoWeekLow as number | undefined,
    averageVolume: detail.averageVolume as number | undefined,
    priceToBook: stats.priceToBook as number | undefined,
    returnOnEquity: financial.returnOnEquity as number | undefined,
    revenueGrowth: financial.revenueGrowth as number | undefined,
    earningsGrowth: financial.earningsGrowth as number | undefined,
    website: (profile.website as string) || '',
    employees: profile.fullTimeEmployees as number | undefined,
    logo: undefined,
    address: (profile.address1 as string) || '',
    city: (profile.city as string) || '',
    phone: (profile.phone as string) || '',
    fullTimeEmployees: profile.fullTimeEmployees as number | undefined,
    longBusinessSummary: (profile.longBusinessSummary as string) || '',
  };

  return setCache(cacheKey, info);
}

// ============================================================
// Financial Statements
// ============================================================

interface FinancialResult {
  incomeStatementHistory?: {
    incomeStatementHistory: Array<Record<string, unknown>>;
  };
  balanceSheetHistory?: {
    balanceSheetStatements: Array<Record<string, unknown>>;
  };
  cashflowStatementHistory?: {
    cashflowStatements: Array<Record<string, unknown>>;
  };
}

export async function getFinancials(symbol: string): Promise<FinancialData> {
  const cacheKey = `financials_${symbol}`;
  const cached = getCached<FinancialData>(cacheKey);
  if (cached) return cached;

  const result = await yahooFinance.quoteSummary(symbol, {
    modules: ['incomeStatementHistory', 'balanceSheetHistory', 'cashflowStatementHistory'],
  }) as unknown as FinancialResult;

  const incomeHistory = result.incomeStatementHistory?.incomeStatementHistory || [];
  const balanceHistory = result.balanceSheetHistory?.balanceSheetStatements || [];
  const cashflowHistory = result.cashflowStatementHistory?.cashflowStatements || [];

  const financials: FinancialData = {
    symbol,
    incomeStatement: incomeHistory.map((stmt: Record<string, unknown>) => ({
      date: (stmt.endDate as Date)?.toISOString().split('T')[0] || '',
      revenue: (stmt.totalRevenue as number) || 0,
      costOfRevenue: (stmt.costOfRevenue as number) || 0,
      grossProfit: (stmt.grossProfit as number) || 0,
      operatingIncome: (stmt.operatingIncome as number) || 0,
      netIncome: (stmt.netIncome as number) || 0,
      eps: 0,
      ebitda: (stmt.ebitda as number) || 0,
    })),
    balanceSheet: balanceHistory.map((stmt: Record<string, unknown>) => ({
      date: (stmt.endDate as Date)?.toISOString().split('T')[0] || '',
      totalAssets: (stmt.totalAssets as number) || 0,
      totalLiabilities: (stmt.totalLiabilities as number) || 0,
      totalEquity: 0,
      cash: (stmt.cash as number) || 0,
      totalDebt: 0,
      currentAssets: 0,
      currentLiabilities: 0,
    })),
    cashFlow: cashflowHistory.map((stmt: Record<string, unknown>) => ({
      date: (stmt.endDate as Date)?.toISOString().split('T')[0] || '',
      operatingCashFlow: 0,
      capitalExpenditure: (stmt.capitalExpenditures as number) || 0,
      freeCashFlow: 0,
      dividendsPaid: 0,
      netIncome: 0,
    })),
  };

  return setCache(cacheKey, financials);
}

// ============================================================
// Dividends
// ============================================================

export async function getDividends(symbol: string): Promise<DividendData[]> {
  const cacheKey = `dividends_${symbol}`;
  const cached = getCached<DividendData[]>(cacheKey);
  if (cached) return cached;

  try {
    const result = await yahooFinance.historical(symbol, {
      period1: '2000-01-01',
      events: 'dividends' as const,
    });

    const dividends: DividendData[] = (result as unknown as Array<Record<string, unknown>>).map(
      (row) => ({
        date: (row.date as Date)?.toISOString().split('T')[0] || '',
        amount: (row.dividends as number) || 0,
      })
    );

    return setCache(cacheKey, dividends);
  } catch {
    return setCache(cacheKey, []);
  }
}

// ============================================================
// Search Stocks
// ============================================================

export async function searchStocks(query: string): Promise<Stock[]> {
  const results: Stock[] = [];
  const lowerQuery = query.toLowerCase();

  for (const [symbol, name] of Object.entries(BIST_STOCKS)) {
    if (
      symbol.toLowerCase().includes(lowerQuery) ||
      name.toLowerCase().includes(lowerQuery)
    ) {
      try {
        results.push(await getStockDetail(symbol));
      } catch {
        results.push({
          symbol,
          name,
          sector: SYMBOL_SECTORS[symbol] || 'Diger',
          price: 0,
          change: 0,
          changePercent: 0,
          volume: 0,
        });
      }
    }
  }

  return results;
}

// ============================================================
// Get all BIST stocks with current quotes
// ============================================================

export async function getAllBISTStocks(): Promise<Stock[]> {
  const symbols = Object.keys(BIST_STOCKS);
  const stocks: Stock[] = [];

  // Fetch in batches to avoid rate limiting
  const batchSize = 10;
  for (let i = 0; i < symbols.length; i += batchSize) {
    const batch = symbols.slice(i, i + batchSize);
    const promises = batch.map(async (symbol) => {
      try {
        return await getStockDetail(symbol);
      } catch {
        return {
          symbol,
          name: BIST_STOCKS[symbol as keyof typeof BIST_STOCKS],
          sector: SYMBOL_SECTORS[symbol] || 'Diger',
          price: 0,
          change: 0,
          changePercent: 0,
          volume: 0,
        } as Stock;
      }
    });

    const batchResults = await Promise.allSettled(promises);
    for (const result of batchResults) {
      if (result.status === 'fulfilled') {
        stocks.push(result.value);
      }
    }
  }

  return stocks;
}

// ============================================================
// Clear cache
// ============================================================

export function clearCache(): void {
  cache.clear();
}
