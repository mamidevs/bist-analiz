// ============================================================
// BIST Analiz — API: GET /api/stock/[symbol]/info
// Returns company info
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import yahooFinance from 'yahoo-finance2';
import { BIST_STOCKS, SYMBOL_SECTORS } from '@/lib/constants';

interface QuoteSummaryResult {
  summaryProfile?: Record<string, unknown>;
  summaryDetail?: Record<string, unknown>;
  defaultKeyStatistics?: Record<string, unknown>;
  financialData?: Record<string, unknown>;
  price?: Record<string, unknown>;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ symbol: string }> }
) {
  try {
    const { symbol } = await params;
    const decodedSymbol = decodeURIComponent(symbol);

    const result = await yahooFinance.quoteSummary(decodedSymbol, {
      modules: ['price', 'summaryDetail', 'defaultKeyStatistics', 'financialData', 'summaryProfile'],
    }) as unknown as QuoteSummaryResult;

    const profile = result.summaryProfile || {};
    const detail = result.summaryDetail || {};
    const stats = result.defaultKeyStatistics || {};
    const financial = result.financialData || {};
    const price = result.price || {};

    const info = {
      symbol: decodedSymbol,
      name: (price.shortName as string) || BIST_STOCKS[decodedSymbol as keyof typeof BIST_STOCKS] || decodedSymbol,
      description: '',
      sector: (profile.sector as string) || SYMBOL_SECTORS[decodedSymbol as keyof typeof SYMBOL_SECTORS] || '',
      industry: (profile.industry as string) || '',
      country: 'Turkey',
      exchange: 'IST',
      marketCap: price.marketCap as number | undefined,
      peRatio: (detail.trailingPE as number) ?? null,
      eps: (stats.trailingEps as number) ?? null,
      dividendYield: (detail.dividendYield as number) ?? null,
      beta: (stats.beta as number) ?? null,
      fiftyTwoWeekHigh: (detail.fiftyTwoWeekHigh as number) ?? null,
      fiftyTwoWeekLow: (detail.fiftyTwoWeekLow as number) ?? null,
      averageVolume: (detail.averageVolume as number) ?? null,
      priceToBook: (stats.priceToBook as number) ?? null,
      returnOnEquity: (financial.returnOnEquity as number) ?? null,
      revenueGrowth: (financial.revenueGrowth as number) ?? null,
      earningsGrowth: (financial.earningsGrowth as number) ?? null,
      website: (profile.website as string) || '',
      employees: (profile.fullTimeEmployees as number) ?? null,
      address: (profile.address1 as string) || '',
      city: (profile.city as string) || '',
      phone: (profile.phone as string) || '',
      longBusinessSummary: (profile.longBusinessSummary as string) || '',
    };

    return NextResponse.json({ success: true, data: info });
  } catch (error) {
    console.error('Info API error:', error);
    return NextResponse.json(
      { success: false, error: 'Şirket bilgisi alınamadı' },
      { status: 500 }
    );
  }
}
