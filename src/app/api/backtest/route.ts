// ============================================================
// BIST Analiz — API: POST /api/backtest
// Runs backtest and returns results
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import yahooFinance from 'yahoo-finance2';
import { BacktestEngine } from '@/lib/backtest';
import { YAHOO_INTERVALS, YAHOO_PERIODS } from '@/lib/constants';
import type { BacktestConfig, TimeframeKey } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body: BacktestConfig = await request.json();

    const {
      symbol,
      timeframe = '1d',
      indicator = 'lrc',
      indicatorParams = {},
      strategy = 'signal_only',
      strategyParams = {},
      initialCapital = 100000,
    } = body;

    if (!symbol) {
      return NextResponse.json(
        { success: false, error: 'Sembol gereklidir' },
        { status: 400 }
      );
    }

    // Fetch OHLCV data
    const tf = timeframe as TimeframeKey;
    const interval = YAHOO_INTERVALS[tf] || '1d';
    const period = YAHOO_PERIODS[tf] || 'max';

    const result = await yahooFinance.historical(symbol, {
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

    if (data.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Veri bulunamadı' },
        { status: 404 }
      );
    }

    // Run backtest
    const config: BacktestConfig = {
      symbol,
      timeframe: tf,
      indicator,
      indicatorParams,
      strategy,
      strategyParams,
      initialCapital,
    };

    const backtestResult = BacktestEngine.run(config, data);

    return NextResponse.json({
      success: true,
      data: backtestResult,
    });
  } catch (error) {
    console.error('Backtest API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Backtest hatası',
      },
      { status: 500 }
    );
  }
}
