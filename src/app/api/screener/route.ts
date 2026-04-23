// ============================================================
// BIST Analiz — API: GET /api/screener
// Filter and return BIST stocks
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { BIST_STOCKS, SYMBOL_SECTORS } from '@/lib/constants';
import yahooFinance from 'yahoo-finance2';
import type { Stock, ScreenerFilter } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const filters: ScreenerFilter = {
      sector: searchParams.get('sector') || undefined,
      minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
      maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
      minVolume: searchParams.get('minVolume') ? Number(searchParams.get('minVolume')) : undefined,
      minChangePercent: searchParams.get('minChangePercent') ? Number(searchParams.get('minChangePercent')) : undefined,
      maxChangePercent: searchParams.get('maxChangePercent') ? Number(searchParams.get('maxChangePercent')) : undefined,
      sortBy: searchParams.get('sortBy') || 'changePercent',
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
    };

    // Filter symbols by sector first
    let symbols = Object.keys(BIST_STOCKS);

    if (filters.sector) {
      symbols = symbols.filter(
        s => SYMBOL_SECTORS[s as keyof typeof SYMBOL_SECTORS] === filters.sector
      );
    }

    // Fetch quotes
    const symbolsToFetch = symbols.slice(0, 100);

    try {
      const quotes = await yahooFinance.quote(symbolsToFetch) as Record<string, unknown>[];
      const quoteArray = Array.isArray(quotes) ? quotes : [quotes];

      let stocks: Stock[] = quoteArray
        .filter((q) => q.symbol && (q.regularMarketPrice as number) > 0)
        .map((q) => {
          const sym = q.symbol as string;
          return {
            symbol: sym,
            name: BIST_STOCKS[sym as keyof typeof BIST_STOCKS] || (q.shortName as string) || sym,
            sector: SYMBOL_SECTORS[sym as keyof typeof SYMBOL_SECTORS] || 'Diger',
            price: (q.regularMarketPrice as number) || 0,
            change: (q.regularMarketChange as number) || 0,
            changePercent: (q.regularMarketChangePercent as number) || 0,
            volume: (q.regularMarketVolume as number) || 0,
            marketCap: q.marketCap as number | undefined,
            currency: (q.currency as string) || 'TRY',
          };
        });

      // Apply numeric filters
      if (filters.minPrice) stocks = stocks.filter(s => s.price >= filters.minPrice!);
      if (filters.maxPrice) stocks = stocks.filter(s => s.price <= filters.maxPrice!);
      if (filters.minVolume) stocks = stocks.filter(s => s.volume >= filters.minVolume!);
      if (filters.minChangePercent) stocks = stocks.filter(s => s.changePercent >= filters.minChangePercent!);
      if (filters.maxChangePercent) stocks = stocks.filter(s => s.changePercent <= filters.maxChangePercent!);

      // Sort
      const sortKey = (filters.sortBy || 'changePercent') as keyof Stock;
      const sortOrder = filters.sortOrder || 'desc';
      stocks.sort((a, b) => {
        const aVal = (a[sortKey] as number) ?? 0;
        const bVal = (b[sortKey] as number) ?? 0;
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      });

      return NextResponse.json({ success: true, data: stocks });
    } catch {
      // Fallback
      const stocks: Stock[] = symbolsToFetch.map(symbol => ({
        symbol,
        name: BIST_STOCKS[symbol as keyof typeof BIST_STOCKS] || symbol,
        sector: SYMBOL_SECTORS[symbol as keyof typeof SYMBOL_SECTORS] || 'Diger',
        price: 0,
        change: 0,
        changePercent: 0,
        volume: 0,
      }));

      return NextResponse.json({ success: true, data: stocks });
    }
  } catch (error) {
    console.error('Screener API error:', error);
    return NextResponse.json(
      { success: false, error: 'Tarama hatası' },
      { status: 500 }
    );
  }
}
