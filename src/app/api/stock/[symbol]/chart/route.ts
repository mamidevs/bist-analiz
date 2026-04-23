// ============================================================
// BIST Analiz — API: GET /api/stock/[symbol]/chart
// Returns OHLCV chart data
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import yahooFinance from 'yahoo-finance2';
import { YAHOO_INTERVALS, YAHOO_PERIODS } from '@/lib/constants';
import type { TimeframeKey } from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ symbol: string }> }
) {
  try {
    const { symbol } = await params;
    const decodedSymbol = decodeURIComponent(symbol);
    const { searchParams } = new URL(request.url);
    const timeframe = (searchParams.get('timeframe') || '1d') as TimeframeKey;

    const interval = YAHOO_INTERVALS[timeframe] || '1d';
    const period = YAHOO_PERIODS[timeframe] || 'max';

    const result = await yahooFinance.historical(decodedSymbol, {
      period1: period === 'max' ? '1900-01-01' : period,
      interval,
    }) as Array<{ date: Date; open: number | null; high: number | null; low: number | null; close: number | null; volume: number | null }>;

    const data = result.map((row) => ({
      date: row.date.toISOString().split('T')[0],
      open: row.open ?? 0,
      high: row.high ?? 0,
      low: row.low ?? 0,
      close: row.close ?? 0,
      volume: row.volume ?? 0,
    })).filter((d) => d.close > 0);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Chart API error:', error);
    return NextResponse.json(
      { success: false, error: 'Grafik verisi alınamadı' },
      { status: 500 }
    );
  }
}
