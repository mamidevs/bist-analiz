// ============================================================
// BIST Analiz — API: GET /api/stocks
// Returns BIST stocks list with optional search
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { BIST_STOCKS, SYMBOL_SECTORS } from '@/lib/constants';
import yahooFinance from 'yahoo-finance2';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';

    // Filter stocks by query
    let matchedSymbols: string[] = [];
    const allSymbols = Object.keys(BIST_STOCKS);

    if (query.length >= 1) {
      const q = query.toLowerCase();
      for (const symbol of allSymbols) {
        const name = BIST_STOCKS[symbol as keyof typeof BIST_STOCKS];
        if (symbol.toLowerCase().includes(q) || name.toLowerCase().includes(q)) {
          matchedSymbols.push(symbol);
        }
      }
    } else {
      matchedSymbols = allSymbols;
    }

    // Try to get quotes for matched symbols (limit to avoid rate limits)
    const symbolsToFetch = matchedSymbols.slice(0, 50);

    try {
      const quotes = await yahooFinance.quote(symbolsToFetch) as Record<string, unknown>[];
      const quoteArray = Array.isArray(quotes) ? quotes : [quotes];

      const stocks = quoteArray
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

      // Sort by absolute change percent (top movers)
      stocks.sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));

      return NextResponse.json({ success: true, data: stocks });
    } catch {
      // Fallback: return stock list without live prices
      const stocks = symbolsToFetch.map(symbol => ({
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
    console.error('Stocks API error:', error);
    return NextResponse.json(
      { success: false, error: 'Hisse listesi alınamadı' },
      { status: 500 }
    );
  }
}
