// ============================================================
// BIST Analiz — API: GET /api/stock/[symbol]
// Returns stock detail with current price
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { BIST_STOCKS, SYMBOL_SECTORS } from '@/lib/constants';
import yahooFinance from 'yahoo-finance2';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ symbol: string }> }
) {
  try {
    const { symbol } = await params;
    const decodedSymbol = decodeURIComponent(symbol);

    const quote = await yahooFinance.quote(decodedSymbol) as Record<string, unknown>;

    const stock = {
      symbol: decodedSymbol,
      name: BIST_STOCKS[decodedSymbol as keyof typeof BIST_STOCKS] || (quote.shortName as string) || decodedSymbol,
      sector: SYMBOL_SECTORS[decodedSymbol as keyof typeof SYMBOL_SECTORS] || 'Diger',
      price: (quote.regularMarketPrice as number) ?? 0,
      change: (quote.regularMarketChange as number) ?? 0,
      changePercent: (quote.regularMarketChangePercent as number) ?? 0,
      volume: (quote.regularMarketVolume as number) ?? 0,
      marketCap: quote.marketCap as number | undefined,
      currency: (quote.currency as string) || 'TRY',
    };

    return NextResponse.json({ success: true, data: stock });
  } catch (error) {
    console.error('Stock detail API error:', error);
    return NextResponse.json(
      { success: false, error: 'Hisse detayı alınamadı' },
      { status: 500 }
    );
  }
}
