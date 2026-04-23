// ============================================================
// BIST Analiz — API: GET /api/stock/[symbol]/financials
// Returns financial statements
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import yahooFinance from 'yahoo-finance2';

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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ symbol: string }> }
) {
  try {
    const { symbol } = await params;
    const decodedSymbol = decodeURIComponent(symbol);

    const result = await yahooFinance.quoteSummary(decodedSymbol, {
      modules: ['incomeStatementHistory', 'balanceSheetHistory', 'cashflowStatementHistory'],
    }) as unknown as FinancialResult;

    const incomeHistory = result.incomeStatementHistory?.incomeStatementHistory || [];
    const balanceHistory = result.balanceSheetHistory?.balanceSheetStatements || [];
    const cashflowHistory = result.cashflowStatementHistory?.cashflowStatements || [];

    const financials = {
      symbol: decodedSymbol,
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

    return NextResponse.json({ success: true, data: financials });
  } catch (error) {
    console.error('Financials API error:', error);
    return NextResponse.json(
      { success: false, error: 'Finansal veri alınamadı' },
      { status: 500 }
    );
  }
}
