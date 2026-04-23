// ============================================================
// BIST Analiz — Technical Indicators
// Ported from Python trading-bot-bist-lrc
// ============================================================

import type {
  OHLCVData,
  LRCData,
  SMAData,
  EMAData,
  RSIData,
  MACDData,
  BollingerBandsData,
  VWAPData,
} from './types';

// ============================================================
// Helper: Weighted Moving Average (WMA)
// ============================================================

function calcWMA(values: number[], length: number): (number | null)[] {
  const result: (number | null)[] = [];
  const weights: number[] = [];
  let weightSum = 0;
  for (let i = 1; i <= length; i++) {
    weights.push(i);
    weightSum += i;
  }

  for (let i = 0; i < values.length; i++) {
    if (i < length - 1) {
      result.push(null);
      continue;
    }
    let wma = 0;
    for (let j = 0; j < length; j++) {
      wma += values[i - length + 1 + j] * weights[j];
    }
    result.push(wma / weightSum);
  }
  return result;
}

// ============================================================
// Helper: Simple Moving Average
// ============================================================

function calcSMA(values: number[], period: number): (number | null)[] {
  const result: (number | null)[] = [];
  for (let i = 0; i < values.length; i++) {
    if (i < period - 1) {
      result.push(null);
      continue;
    }
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += values[j];
    }
    result.push(sum / period);
  }
  return result;
}

// ============================================================
// Helper: Exponential Moving Average
// ============================================================

function calcEMA(values: number[], period: number): (number | null)[] {
  const result: (number | null)[] = [];
  const multiplier = 2 / (period + 1);

  for (let i = 0; i < values.length; i++) {
    if (i < period - 1) {
      result.push(null);
      continue;
    }
    if (i === period - 1) {
      // First EMA value is SMA
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += values[j];
      }
      result.push(sum / period);
    } else {
      const prev = result[i - 1];
      if (prev === null) {
        result.push(null);
      } else {
        result.push((values[i] - prev) * multiplier + prev);
      }
    }
  }
  return result;
}

// ============================================================
// Helper: Population Standard Deviation
// ============================================================

function calcStdDev(values: number[], period: number): (number | null)[] {
  const result: (number | null)[] = [];
  for (let i = 0; i < values.length; i++) {
    if (i < period - 1) {
      result.push(null);
      continue;
    }
    let sum = 0;
    let sumSq = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += values[j];
      sumSq += values[j] * values[j];
    }
    const mean = sum / period;
    const variance = sumSq / period - mean * mean;
    result.push(Math.sqrt(Math.max(0, variance)));
  }
  return result;
}

// ============================================================
// LRC — Linear Regression Channel
// Ported from indicators/lrc.py
// PineScript: ta.linreg(source, length, 0) == 3 * WMA - 2 * SMA
// ============================================================

export function calculateLRC(
  data: OHLCVData[],
  params: { lrc_len_high?: number; lrc_len_low?: number } = {}
): LRCData[] {
  const lrcLenHigh = params.lrc_len_high ?? 292;
  const lrcLenLow = params.lrc_len_low ?? 292;

  const highs = data.map(d => d.high);
  const lows = data.map(d => d.low);

  // linreg = 3 * WMA - 2 * SMA (PineScript formula)
  const wmaHigh = calcWMA(highs, lrcLenHigh);
  const smaHigh = calcSMA(highs, lrcLenHigh);
  const wmaLow = calcWMA(lows, lrcLenLow);
  const smaLow = calcSMA(lows, lrcLenLow);

  const devHigh = calcStdDev(highs, lrcLenHigh);
  const devLow = calcStdDev(lows, lrcLenLow);

  const result: LRCData[] = [];

  for (let i = 0; i < data.length; i++) {
    const wh = wmaHigh[i];
    const sh = smaHigh[i];
    const wl = wmaLow[i];
    const sl = smaLow[i];
    const dh = devHigh[i];
    const dl = devLow[i];

    if (wh == null || sh == null || wl == null || sl == null || dh == null || dl == null) {
      continue;
    }

    const lrcHighReg = 3 * wh - 2 * sh;
    const lrcLowReg = 3 * wl - 2 * sl;

    result.push({
      date: data[i].date,
      lrcHighReg,
      lrcLowReg,
      lrcUpperReg: dh + lrcHighReg,
      lrcLowerDev: -dl + lrcLowReg,
    });
  }

  return result;
}

// ============================================================
// SMA — Simple Moving Average with crossover signals
// ============================================================

export function calculateSMA(
  data: OHLCVData[],
  params: { fastPeriod?: number; slowPeriod?: number } = {}
): { smaData: SMAData[]; buySignals: number[]; sellSignals: number[] } {
  const fastPeriod = params.fastPeriod ?? 20;
  const slowPeriod = params.slowPeriod ?? 50;

  const closes = data.map(d => d.close);
  const fastSMA = calcSMA(closes, fastPeriod);
  const slowSMA = calcSMA(closes, slowPeriod);

  const smaData: SMAData[] = [];
  const buySignals: number[] = [];
  const sellSignals: number[] = [];

  for (let i = 0; i < data.length; i++) {
    const fast = fastSMA[i];
    const slow = slowSMA[i];
    if (fast !== null && slow !== null) {
      smaData.push({ date: data[i].date, value: fast });

      // Crossover detection
      if (i > 0) {
        const prevFast = fastSMA[i - 1];
        const prevSlow = slowSMA[i - 1];
        if (prevFast !== null && prevSlow !== null) {
          if (prevFast <= prevSlow && fast > slow) {
            buySignals.push(i);
          }
          if (prevFast >= prevSlow && fast < slow) {
            sellSignals.push(i);
          }
        }
      }
    }
  }

  return { smaData, buySignals, sellSignals };
}

// ============================================================
// EMA — Exponential Moving Average with crossover signals
// ============================================================

export function calculateEMA(
  data: OHLCVData[],
  params: { fastPeriod?: number; slowPeriod?: number } = {}
): { emaData: EMAData[]; buySignals: number[]; sellSignals: number[] } {
  const fastPeriod = params.fastPeriod ?? 12;
  const slowPeriod = params.slowPeriod ?? 26;

  const closes = data.map(d => d.close);
  const fastEMA = calcEMA(closes, fastPeriod);
  const slowEMA = calcEMA(closes, slowPeriod);

  const emaData: EMAData[] = [];
  const buySignals: number[] = [];
  const sellSignals: number[] = [];

  for (let i = 0; i < data.length; i++) {
    const fast = fastEMA[i];
    const slow = slowEMA[i];
    if (fast !== null && slow !== null) {
      emaData.push({ date: data[i].date, value: fast });

      if (i > 0) {
        const prevFast = fastEMA[i - 1];
        const prevSlow = slowEMA[i - 1];
        if (prevFast !== null && prevSlow !== null) {
          if (prevFast <= prevSlow && fast > slow) {
            buySignals.push(i);
          }
          if (prevFast >= prevSlow && fast < slow) {
            sellSignals.push(i);
          }
        }
      }
    }
  }

  return { emaData, buySignals, sellSignals };
}

// ============================================================
// RSI — Relative Strength Index
// ============================================================

export function calculateRSI(
  data: OHLCVData[],
  params: { period?: number; overbought?: number; oversold?: number } = {}
): { rsiData: RSIData[]; buySignals: number[]; sellSignals: number[] } {
  const period = params.period ?? 14;
  const overbought = params.overbought ?? 70;
  const oversold = params.oversold ?? 30;

  const closes = data.map(d => d.close);
  const rsiValues: (number | null)[] = [];

  // Calculate gains and losses
  const gains: number[] = [];
  const losses: number[] = [];

  for (let i = 0; i < closes.length; i++) {
    if (i === 0) {
      gains.push(0);
      losses.push(0);
      rsiValues.push(null);
      continue;
    }

    const change = closes[i] - closes[i - 1];
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? Math.abs(change) : 0);

    if (i < period) {
      rsiValues.push(null);
      continue;
    }

    let avgGain: number;
    let avgLoss: number;

    if (i === period) {
      let sumGain = 0;
      let sumLoss = 0;
      for (let j = 1; j <= period; j++) {
        sumGain += gains[j];
        sumLoss += losses[j];
      }
      avgGain = sumGain / period;
      avgLoss = sumLoss / period;
    } else {
      const prevRSI = rsiValues[i - 1];
      if (prevRSI === null) {
        rsiValues.push(null);
        continue;
      }
      // Back-calculate previous avgGain/avgLoss from prevRSI
      // Use Wilder's smoothing
      const prevAvgGain = gains.slice(Math.max(1, i - period), i).reduce((a, b) => a + b, 0) / period;
      const prevAvgLoss = losses.slice(Math.max(1, i - period), i).reduce((a, b) => a + b, 0) / period;
      avgGain = (prevAvgGain * (period - 1) + gains[i]) / period;
      avgLoss = (prevAvgLoss * (period - 1) + losses[i]) / period;
    }

    if (avgLoss === 0) {
      rsiValues.push(100);
    } else {
      const rs = avgGain / avgLoss;
      rsiValues.push(100 - 100 / (1 + rs));
    }
  }

  const rsiData: RSIData[] = [];
  const buySignals: number[] = [];
  const sellSignals: number[] = [];

  for (let i = 0; i < data.length; i++) {
    const rsi = rsiValues[i];
    if (rsi !== null) {
      rsiData.push({ date: data[i].date, value: rsi });

      // Buy when RSI crosses above oversold level
      // Sell when RSI crosses below overbought level
      if (i > 0 && rsiValues[i - 1] !== null) {
        const prevRSI = rsiValues[i - 1]!;
        if (prevRSI <= oversold && rsi > oversold) {
          buySignals.push(i);
        }
        if (prevRSI >= overbought && rsi < overbought) {
          sellSignals.push(i);
        }
      }
    }
  }

  return { rsiData, buySignals, sellSignals };
}

// ============================================================
// MACD — Moving Average Convergence Divergence
// ============================================================

export function calculateMACD(
  data: OHLCVData[],
  params: { fastPeriod?: number; slowPeriod?: number; signalPeriod?: number } = {}
): { macdData: MACDData[]; buySignals: number[]; sellSignals: number[] } {
  const fastPeriod = params.fastPeriod ?? 12;
  const slowPeriod = params.slowPeriod ?? 26;
  const signalPeriod = params.signalPeriod ?? 9;

  const closes = data.map(d => d.close);
  const fastEMAValues = calcEMA(closes, fastPeriod);
  const slowEMAValues = calcEMA(closes, slowPeriod);

  // MACD line = fast EMA - slow EMA
  const macdLine: (number | null)[] = [];
  for (let i = 0; i < data.length; i++) {
    const fast = fastEMAValues[i];
    const slow = slowEMAValues[i];
    if (fast !== null && slow !== null) {
      macdLine.push(fast - slow);
    } else {
      macdLine.push(null);
    }
  }

  // Signal line = EMA of MACD line
  const validMACD = macdLine.filter(v => v !== null) as number[];
  const signalLine = calcEMA(validMACD, signalPeriod);

  const macdData: MACDData[] = [];
  const buySignals: number[] = [];
  const sellSignals: number[] = [];

  let signalIdx = 0;
  for (let i = 0; i < data.length; i++) {
    const macd = macdLine[i];
    if (macd === null) continue;

    const signal = signalLine[signalIdx];
    signalIdx++;

    if (signal !== null) {
      const histogram = macd - signal;
      macdData.push({
        date: data[i].date,
        macd,
        signal,
        histogram,
      });

      // Buy when MACD crosses above signal
      // Sell when MACD crosses below signal
      if (macdData.length > 1) {
        const prev = macdData[macdData.length - 2];
        if (prev.macd <= prev.signal && macd > signal) {
          buySignals.push(i);
        }
        if (prev.macd >= prev.signal && macd < signal) {
          sellSignals.push(i);
        }
      }
    }
  }

  return { macdData, buySignals, sellSignals };
}

// ============================================================
// Bollinger Bands
// ============================================================

export function calculateBollingerBands(
  data: OHLCVData[],
  params: { period?: number; stdDev?: number } = {}
): { bbData: BollingerBandsData[]; buySignals: number[]; sellSignals: number[] } {
  const period = params.period ?? 20;
  const stdDevMultiplier = params.stdDev ?? 2;

  const closes = data.map(d => d.close);
  const sma = calcSMA(closes, period);
  const stddev = calcStdDev(closes, period);

  const bbData: BollingerBandsData[] = [];
  const buySignals: number[] = [];
  const sellSignals: number[] = [];

  for (let i = 0; i < data.length; i++) {
    const mid = sma[i];
    const sd = stddev[i];
    if (mid === null || sd === null) continue;

    const upper = mid + stdDevMultiplier * sd;
    const lower = mid - stdDevMultiplier * sd;

    bbData.push({
      date: data[i].date,
      upper,
      middle: mid,
      lower,
    });

    // Buy when price crosses above lower band from below
    // Sell when price crosses below upper band from above
    if (bbData.length > 1 && i > 0) {
      const prevClose = closes[i - 1];
      const currClose = closes[i];
      const prevBB = bbData[bbData.length - 2];

      if (prevClose <= prevBB.lower && currClose > lower) {
        buySignals.push(i);
      }
      if (prevClose >= prevBB.upper && currClose < upper) {
        sellSignals.push(i);
      }
    }
  }

  return { bbData, buySignals, sellSignals };
}

// ============================================================
// VWAP — Volume Weighted Average Price
// ============================================================

export function calculateVWAP(data: OHLCVData[]): VWAPData[] {
  const result: VWAPData[] = [];
  let cumulativeTPV = 0;
  let cumulativeVolume = 0;

  for (let i = 0; i < data.length; i++) {
    const typicalPrice = (data[i].high + data[i].low + data[i].close) / 3;
    cumulativeTPV += typicalPrice * data[i].volume;
    cumulativeVolume += data[i].volume;

    if (cumulativeVolume > 0) {
      result.push({
        date: data[i].date,
        value: cumulativeTPV / cumulativeVolume,
      });
    }
  }

  return result;
}

// ============================================================
// Generic signal generation for LRC crossover
// ============================================================

export function generateLRCSignals(data: OHLCVData[], lrcData: LRCData[]): { buySignals: number[]; sellSignals: number[] } {
  const buySignals: number[] = [];
  const sellSignals: number[] = [];

  // Map LRC data dates to data indices
  const dateToIdx = new Map<string, number>();
  data.forEach((d, i) => dateToIdx.set(d.date, i));

  for (let i = 1; i < lrcData.length; i++) {
    const curr = lrcData[i];
    const prev = lrcData[i - 1];
    const idx = dateToIdx.get(curr.date);
    if (idx === undefined) continue;

    // Buy: lrcHighReg crosses above lrcLowReg
    if (prev.lrcHighReg <= prev.lrcLowReg && curr.lrcHighReg > curr.lrcLowReg) {
      buySignals.push(idx);
    }
    // Sell: lrcHighReg crosses below lrcLowReg
    if (prev.lrcHighReg >= prev.lrcLowReg && curr.lrcHighReg < curr.lrcLowReg) {
      sellSignals.push(idx);
    }
  }

  return { buySignals, sellSignals };
}
