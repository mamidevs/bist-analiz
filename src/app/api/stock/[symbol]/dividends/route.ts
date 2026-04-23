// ============================================================
// BIST Analiz — API: GET /api/stock/[symbol]/dividends
// Returns dividend history
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import yahooFinance from 'yahoo-finance2';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ symbol: string }> }
) {
  try {
    const { symbol } = await params;
    const decodedSymbol = decodeURIComponent(symbol);

    try {
      const result = await yahooFinance.historical(decodedSymbol, {
        period1: '2000-01-01',
        events: 'dividends' as const,
      });

      const dividends = (result as unknown as Array<Record<string, unknown>>).map(
        (row) => ({
          date: (row.date as Date)?.toISOString().split('T')[0] || '',
          amount: (row.dividends as number) || 0,
        })
      ).filter((d: { amount: number }) => d.amount > 0);

      return NextResponse.json({ success: true, data: dividends });
    } catch {
      // Return empty if dividends not available
      return NextResponse.json({ success: true, data: [] });
    }
  } catch (error) {
    console.error('Dividends API error:', error);
    return NextResponse.json(
      { success: false, error: 'Temettü verisi alınamadı' },
      { status: 500 }
    );
  }
}
