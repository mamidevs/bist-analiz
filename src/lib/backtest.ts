// ============================================================
// BIST Analiz — Backtest Engine
// Ported from Python trading-bot-bist-lrc/core/engine.py, strategies/, core/metrics.py
// ============================================================

import type {
  OHLCVData,
  Trade,
  BacktestMetrics,
  EquityPoint,
  BacktestConfig,
  BacktestResult,
  StrategyType,
  IndicatorType,
} from './types';

import {
  calculateLRC,
  calculateSMA,
  calculateEMA,
  calculateRSI,
  calculateMACD,
  calculateBollingerBands,
  generateLRCSignals,
} from './indicators';

// ============================================================
// Trade helper (matches Python make_trade)
// ============================================================

interface Position {
  entryDate: string;
  entryPrice: number;
  entryIndex: number;
}

function makeTrade(
  position: Position,
  exitDate: string,
  exitPrice: number,
  reason: string
): Trade {
  const pct = (exitPrice - position.entryPrice) / position.entryPrice * 100;
  return {
    entryDate: position.entryDate,
    entryPrice: Math.round(position.entryPrice * 100) / 100,
    exitDate,
    exitPrice: Math.round(exitPrice * 100) / 100,
    profitLossPercent: Math.round(pct * 100) / 100,
    exitReason: reason,
    result: pct > 0 ? 'Kazanc' : 'Kayip',
  };
}

// ============================================================
// Metrics calculation (matches Python calc_metrics)
// ============================================================

function calcMetrics(trades: Trade[]): BacktestMetrics {
  if (trades.length === 0) {
    return {
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      winRate: 0,
      totalReturn: 0,
      averageReturn: 0,
      averageWin: 0,
      averageLoss: 0,
      maxDrawdown: 0,
      profitFactor: 'N/A',
    };
  }

  // Filter out open positions
  const closed = trades.filter(t => t.exitReason !== 'Acik');

  if (closed.length === 0) {
    return {
      totalTrades: trades.length,
      winningTrades: 0,
      losingTrades: 0,
      winRate: 0,
      totalReturn: 0,
      averageReturn: 0,
      averageWin: 0,
      averageLoss: 0,
      maxDrawdown: 0,
      profitFactor: 'N/A',
    };
  }

  const totalTrades = closed.length;
  const winning = closed.filter(t => t.profitLossPercent > 0);
  const losing = closed.filter(t => t.profitLossPercent <= 0);
  const winCount = winning.length;
  const lossCount = losing.length;
  const winRate = (winCount / totalTrades) * 100;

  const totalReturn = closed.reduce((sum, t) => sum + t.profitLossPercent, 0);
  const avgProfit = totalReturn / totalTrades;
  const avgWin = winCount > 0 ? winning.reduce((sum, t) => sum + t.profitLossPercent, 0) / winCount : 0;
  const avgLoss = lossCount > 0 ? losing.reduce((sum, t) => sum + t.profitLossPercent, 0) / lossCount : 0;

  // Max Drawdown from cumulative returns
  const cumulative: number[] = [];
  let cumVal = 1;
  for (const t of closed) {
    cumVal *= (1 + t.profitLossPercent / 100);
    cumulative.push(cumVal);
  }

  let rollingMax = cumulative[0];
  let maxDrawdown = 0;
  for (let i = 0; i < cumulative.length; i++) {
    rollingMax = Math.max(rollingMax, cumulative[i]);
    const dd = ((cumulative[i] - rollingMax) / rollingMax) * 100;
    maxDrawdown = Math.min(maxDrawdown, dd);
  }

  // Profit Factor
  const totalGains = winning.reduce((sum, t) => sum + t.profitLossPercent, 0);
  const totalLosses = Math.abs(losing.reduce((sum, t) => sum + t.profitLossPercent, 0));
  let profitFactor: number | string;
  if (totalLosses > 0) {
    profitFactor = Math.round((totalGains / totalLosses) * 100) / 100;
  } else if (totalGains === 0) {
    profitFactor = 'N/A';
  } else {
    profitFactor = 'inf';
  }

  return {
    totalTrades,
    winningTrades: winCount,
    losingTrades: lossCount,
    winRate: Math.round(winRate * 10) / 10,
    totalReturn: Math.round(totalReturn * 100) / 100,
    averageReturn: Math.round(avgProfit * 100) / 100,
    averageWin: Math.round(avgWin * 100) / 100,
    averageLoss: Math.round(avgLoss * 100) / 100,
    maxDrawdown: Math.round(maxDrawdown * 100) / 100,
    profitFactor,
  };
}

// ============================================================
// Equity curve calculation
// ============================================================

function buildEquityCurve(data: OHLCVData[], trades: Trade[], initialCapital: number): EquityPoint[] {
  const points: EquityPoint[] = [];
  let equity = initialCapital;
  let peak = initialCapital;

  // Build a map of entry/exit indices
  const tradeEntries = new Map<number, Trade>();
  const tradeExits = new Map<number, Trade[]>();

  for (const trade of trades) {
    const entryIdx = data.findIndex(d => d.date === trade.entryDate);
    const exitIdx = trade.exitDate ? data.findIndex(d => d.date === trade.exitDate) : data.length - 1;

    if (entryIdx >= 0) {
      tradeEntries.set(entryIdx, trade);
    }
    if (exitIdx >= 0) {
      const existing = tradeExits.get(exitIdx) || [];
      existing.push(trade);
      tradeExits.set(exitIdx, existing);
    }
  }

  for (let i = 0; i < data.length; i++) {
    // Apply any trade exits at this point
    const exits = tradeExits.get(i);
    if (exits) {
      for (const trade of exits) {
        const pctReturn = trade.profitLossPercent / 100;
        equity *= (1 + pctReturn);
      }
    }

    peak = Math.max(peak, equity);
    const drawdown = ((equity - peak) / peak) * 100;

    points.push({
      date: data[i].date,
      equity: Math.round(equity * 100) / 100,
      drawdown: Math.round(drawdown * 100) / 100,
    });
  }

  return points;
}

// ============================================================
// Strategy implementations (ported from Python strategies/)
// ============================================================

type SignalArrays = { buySignals: number[]; sellSignals: number[] };

function runSignalOnlyStrategy(data: OHLCVData[], signals: SignalArrays): Trade[] {
  const trades: Trade[] = [];
  let position: Position | null = null;

  const allEvents: { type: 'buy' | 'sell'; index: number }[] = [
    ...signals.buySignals.map(i => ({ type: 'buy' as const, index: i })),
    ...signals.sellSignals.map(i => ({ type: 'sell' as const, index: i })),
  ].sort((a, b) => a.index - b.index);

  for (const event of allEvents) {
    const row = data[event.index];

    if (event.type === 'buy' && position === null) {
      position = {
        entryDate: row.date,
        entryPrice: row.close,
        entryIndex: event.index,
      };
    } else if (event.type === 'sell' && position !== null) {
      trades.push(makeTrade(position, row.date, row.close, 'Sinyal'));
      position = null;
    }
  }

  // Close any open position
  if (position !== null) {
    const lastRow = data[data.length - 1];
    trades.push(makeTrade(position, lastRow.date, lastRow.close, 'Acik'));
  }

  return trades;
}

function runTakeProfitStrategy(
  data: OHLCVData[],
  signals: SignalArrays,
  tpPct: number
): Trade[] {
  const trades: Trade[] = [];
  let position: Position | null = null;

  for (let i = 0; i < data.length; i++) {
    const row = data[i];

    if (signals.buySignals.includes(i) && position === null) {
      position = {
        entryDate: row.date,
        entryPrice: row.close,
        entryIndex: i,
      };
      continue;
    }

    if (position !== null) {
      const price = row.close;
      const pct = ((price - position.entryPrice) / position.entryPrice) * 100;

      if (pct >= tpPct) {
        const tpPrice = position.entryPrice * (1 + tpPct / 100);
        trades.push(makeTrade(position, row.date, tpPrice, 'TP'));
        position = null;
      }
    }
  }

  if (position !== null) {
    const lastRow = data[data.length - 1];
    trades.push(makeTrade(position, lastRow.date, lastRow.close, 'Acik'));
  }

  return trades;
}

function runStopLossStrategy(
  data: OHLCVData[],
  signals: SignalArrays,
  slPct: number
): Trade[] {
  const trades: Trade[] = [];
  let position: Position | null = null;

  for (let i = 0; i < data.length; i++) {
    const row = data[i];

    if (signals.buySignals.includes(i) && position === null) {
      position = {
        entryDate: row.date,
        entryPrice: row.close,
        entryIndex: i,
      };
      continue;
    }

    if (position !== null) {
      const price = row.close;
      const pct = ((price - position.entryPrice) / position.entryPrice) * 100;

      if (pct <= -slPct) {
        const slPrice = position.entryPrice * (1 - slPct / 100);
        trades.push(makeTrade(position, row.date, slPrice, 'SL'));
        position = null;
      } else if (signals.sellSignals.includes(i)) {
        trades.push(makeTrade(position, row.date, price, 'Sinyal'));
        position = null;
      }
    }
  }

  if (position !== null) {
    const lastRow = data[data.length - 1];
    trades.push(makeTrade(position, lastRow.date, lastRow.close, 'Acik'));
  }

  return trades;
}

function runTPSLStrategy(
  data: OHLCVData[],
  signals: SignalArrays,
  tpPct: number,
  slPct: number
): Trade[] {
  const trades: Trade[] = [];
  let position: Position | null = null;

  for (let i = 0; i < data.length; i++) {
    const row = data[i];

    if (signals.buySignals.includes(i) && position === null) {
      position = {
        entryDate: row.date,
        entryPrice: row.close,
        entryIndex: i,
      };
      continue;
    }

    if (position !== null) {
      const price = row.close;
      const pct = ((price - position.entryPrice) / position.entryPrice) * 100;

      if (pct >= tpPct) {
        const tpPrice = position.entryPrice * (1 + tpPct / 100);
        trades.push(makeTrade(position, row.date, tpPrice, 'TP'));
        position = null;
      } else if (pct <= -slPct) {
        const slPrice = position.entryPrice * (1 - slPct / 100);
        trades.push(makeTrade(position, row.date, slPrice, 'SL'));
        position = null;
      }
    }
  }

  if (position !== null) {
    const lastRow = data[data.length - 1];
    trades.push(makeTrade(position, lastRow.date, lastRow.close, 'Acik'));
  }

  return trades;
}

function runSignalSLStrategy(
  data: OHLCVData[],
  signals: SignalArrays,
  slPct: number
): Trade[] {
  const trades: Trade[] = [];
  let position: Position | null = null;

  for (let i = 0; i < data.length; i++) {
    const row = data[i];

    if (signals.buySignals.includes(i) && position === null) {
      position = {
        entryDate: row.date,
        entryPrice: row.close,
        entryIndex: i,
      };
      continue;
    }

    if (position !== null) {
      const price = row.close;
      const pct = ((price - position.entryPrice) / position.entryPrice) * 100;
      const slPrice = position.entryPrice * (1 - slPct / 100);

      if (pct <= -slPct) {
        trades.push(makeTrade(position, row.date, slPrice, 'SL'));
        position = null;
      } else if (signals.sellSignals.includes(i)) {
        trades.push(makeTrade(position, row.date, price, 'Sinyal'));
        position = null;
      }
    }
  }

  if (position !== null) {
    const lastRow = data[data.length - 1];
    trades.push(makeTrade(position, lastRow.date, lastRow.close, 'Acik'));
  }

  return trades;
}

// ============================================================
// Main Backtest Engine
// ============================================================

export class BacktestEngine {
  /**
   * Run a full backtest pipeline.
   * 1. Calculate indicator values
   * 2. Generate buy/sell signals
   * 3. Execute strategy
   * 4. Calculate metrics
   * 5. Build equity curve
   */
  static run(config: BacktestConfig, data: OHLCVData[]): BacktestResult {
    if (data.length === 0) {
      return {
        trades: [],
        metrics: calcMetrics([]),
        equityCurve: [],
        enrichedData: data,
      };
    }

    // Step 1 & 2: Calculate indicator and generate signals
    const signals = this.calculateSignals(data, config.indicator, config.indicatorParams);

    // Step 3: Execute strategy
    const trades = this.executeStrategy(data, signals, config.strategy, config.strategyParams);

    // Step 4: Calculate metrics
    const metrics = calcMetrics(trades);

    // Step 5: Build equity curve
    const equityCurve = buildEquityCurve(data, trades, config.initialCapital);

    return {
      trades,
      metrics,
      equityCurve,
      enrichedData: data,
    };
  }

  /** Calculate indicator values and generate buy/sell signals */
  static calculateSignals(
    data: OHLCVData[],
    indicator: IndicatorType,
    params: Record<string, number>
  ): SignalArrays {
    switch (indicator) {
      case 'lrc': {
        const lrcData = calculateLRC(data, params);
        return generateLRCSignals(data, lrcData);
      }
      case 'sma': {
        const result = calculateSMA(data, params);
        return { buySignals: result.buySignals, sellSignals: result.sellSignals };
      }
      case 'ema': {
        const result = calculateEMA(data, params);
        return { buySignals: result.buySignals, sellSignals: result.sellSignals };
      }
      case 'rsi': {
        const result = calculateRSI(data, params);
        return { buySignals: result.buySignals, sellSignals: result.sellSignals };
      }
      case 'macd': {
        const result = calculateMACD(data, params);
        return { buySignals: result.buySignals, sellSignals: result.sellSignals };
      }
      case 'bb': {
        const result = calculateBollingerBands(data, params);
        return { buySignals: result.buySignals, sellSignals: result.sellSignals };
      }
      case 'vwap':
        // VWAP doesn't generate crossover signals on its own, use SMA 20/50 as fallback
        return { buySignals: [], sellSignals: [] };
      default:
        return { buySignals: [], sellSignals: [] };
    }
  }

  /** Execute strategy on data with signals */
  static executeStrategy(
    data: OHLCVData[],
    signals: SignalArrays,
    strategy: StrategyType,
    params: Record<string, number>
  ): Trade[] {
    switch (strategy) {
      case 'signal_only':
        return runSignalOnlyStrategy(data, signals);
      case 'take_profit':
        return runTakeProfitStrategy(data, signals, params.tp_pct ?? 15);
      case 'stop_loss':
        return runStopLossStrategy(data, signals, params.sl_pct ?? 5);
      case 'tp_sl':
        return runTPSLStrategy(data, signals, params.tp_pct ?? 15, params.sl_pct ?? 5);
      case 'signal_sl':
        return runSignalSLStrategy(data, signals, params.sl_pct ?? 5);
      default:
        return runSignalOnlyStrategy(data, signals);
    }
  }
}
