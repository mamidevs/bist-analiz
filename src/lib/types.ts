// ============================================================
// BIST Analiz — TypeScript Type Definitions
// ============================================================

/** Basic stock info shown in lists and search results */
export interface Stock {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap?: number;
  currency?: string;
}

/** Single OHLCV candle */
export interface OHLCVData {
  date: string; // ISO string
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

/** Detailed company info from Yahoo Finance */
export interface StockInfo {
  symbol: string;
  name: string;
  description?: string;
  sector?: string;
  industry?: string;
  country?: string;
  exchange?: string;
  marketCap?: number;
  peRatio?: number;
  eps?: number;
  dividendYield?: number;
  beta?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  averageVolume?: number;
  priceToBook?: number;
  returnOnEquity?: number;
  revenueGrowth?: number;
  earningsGrowth?: number;
  website?: string;
  employees?: number;
  logo?: string;
  address?: string;
  city?: string;
  phone?: string;
  fullTimeEmployees?: number;
  longBusinessSummary?: string;
}

/** Financial statement data */
export interface FinancialData {
  symbol: string;
  incomeStatement: IncomeStatement[];
  balanceSheet: BalanceSheet[];
  cashFlow: CashFlowStatement[];
}

export interface IncomeStatement {
  date: string;
  revenue: number;
  costOfRevenue: number;
  grossProfit: number;
  operatingIncome: number;
  netIncome: number;
  eps: number;
  ebitda: number;
}

export interface BalanceSheet {
  date: string;
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  cash: number;
  totalDebt: number;
  currentAssets: number;
  currentLiabilities: number;
}

export interface CashFlowStatement {
  date: string;
  operatingCashFlow: number;
  capitalExpenditure: number;
  freeCashFlow: number;
  dividendsPaid: number;
  netIncome: number;
}

/** Dividend data */
export interface DividendData {
  date: string;
  amount: number;
  currency?: string;
}

// ============================================================
// Technical Indicator Types
// ============================================================

export type IndicatorType = 'lrc' | 'sma' | 'ema' | 'rsi' | 'macd' | 'bb' | 'vwap';

export interface IndicatorConfig {
  type: IndicatorType;
  params: Record<string, number>;
}

export interface LRCData {
  date: string;
  lrcHighReg: number;
  lrcLowReg: number;
  lrcUpperReg: number;
  lrcLowerDev: number;
}

export interface SMAData {
  date: string;
  value: number;
}

export interface EMAData {
  date: string;
  value: number;
}

export interface RSIData {
  date: string;
  value: number;
}

export interface MACDData {
  date: string;
  macd: number;
  signal: number;
  histogram: number;
}

export interface BollingerBandsData {
  date: string;
  upper: number;
  middle: number;
  lower: number;
}

export interface VWAPData {
  date: string;
  value: number;
}

export type IndicatorData = LRCData | SMAData | EMAData | RSIData | MACDData | BollingerBandsData | VWAPData;

// ============================================================
// Backtest Types
// ============================================================

export type StrategyType = 'signal_only' | 'take_profit' | 'stop_loss' | 'tp_sl' | 'signal_sl';

export interface BacktestConfig {
  symbol: string;
  timeframe: string;
  indicator: IndicatorType;
  indicatorParams: Record<string, number>;
  strategy: StrategyType;
  strategyParams: Record<string, number>;
  initialCapital: number;
}

export interface Trade {
  entryDate: string;
  entryPrice: number;
  exitDate: string | null;
  exitPrice: number | null;
  profitLossPercent: number;
  exitReason: string; // 'Sinyal' | 'TP' | 'SL' | 'Acik'
  result: 'Kazanc' | 'Kayip';
}

export interface BacktestMetrics {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalReturn: number;
  averageReturn: number;
  averageWin: number;
  averageLoss: number;
  maxDrawdown: number;
  profitFactor: number | string; // can be 'N/A' or 'inf'
}

export interface EquityPoint {
  date: string;
  equity: number;
  drawdown: number;
}

export interface BacktestResult {
  trades: Trade[];
  metrics: BacktestMetrics;
  equityCurve: EquityPoint[];
  enrichedData: OHLCVData[];
}

// ============================================================
// Strategy & Indicator Config Types
// ============================================================

export interface StrategyConfig {
  type: StrategyType;
  displayName: string;
  params: StrategyParamSpec[];
}

export interface StrategyParamSpec {
  name: string;
  label: string;
  min: number;
  max: number;
  default: number;
  step?: number;
}

export interface IndicatorConfigSpec {
  type: IndicatorType;
  displayName: string;
  category: string;
  description: string;
  params: IndicatorParamSpec[];
}

export interface IndicatorParamSpec {
  name: string;
  label: string;
  min: number;
  max: number;
  default: number;
  step?: number;
}

// ============================================================
// Screener Types
// ============================================================

export interface ScreenerFilter {
  sector?: string;
  minPrice?: number;
  maxPrice?: number;
  minVolume?: number;
  maxVolume?: number;
  minChangePercent?: number;
  maxChangePercent?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// ============================================================
// API Response Types
// ============================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// ============================================================
// Chart Marker Types
// ============================================================

export interface ChartMarker {
  time: string;
  position: 'belowBar' | 'aboveBar';
  color: string;
  shape: 'arrowUp' | 'arrowDown' | 'circle';
  text?: string;
}

// ============================================================
// Timeframe Types
// ============================================================

export type TimeframeKey = '1d' | '1wk' | '1mo' | '1h';
