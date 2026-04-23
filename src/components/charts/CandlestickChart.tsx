// ============================================================
// BIST Analiz — CandlestickChart Component
// TradingView lightweight-charts v5 wrapper
// ============================================================

'use client';

import { useEffect, useRef, useCallback } from 'react';
import {
  createChart,
  createSeriesMarkers,
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
  type HistogramData,
  type Time,
  ColorType,
  CrosshairMode,
} from 'lightweight-charts';
import type { OHLCVData, Trade, LRCData, BollingerBandsData, SMAData, EMAData, ChartMarker } from '@/lib/types';
import { CHART_COLORS } from '@/lib/constants';

interface CandlestickChartProps {
  data: OHLCVData[];
  trades?: Trade[];
  lrcData?: LRCData[];
  smaData?: SMAData[];
  emaData?: EMAData[];
  bbData?: BollingerBandsData[];
  height?: number;
  onCrosshairMove?: (data: { date: string; price: number } | null) => void;
}

export function CandlestickChart({
  data,
  trades = [],
  lrcData,
  smaData,
  emaData,
  bbData,
  height = 500,
  onCrosshairMove,
}: CandlestickChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  const buildChart = useCallback(() => {
    if (!chartContainerRef.current || data.length === 0) return;

    // Clear previous chart
    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
    }

    const container = chartContainerRef.current;

    const chart = createChart(container, {
      width: container.clientWidth,
      height,
      layout: {
        background: { type: ColorType.Solid, color: CHART_COLORS.background },
        textColor: CHART_COLORS.text,
        fontSize: 12,
      },
      grid: {
        vertLines: { color: CHART_COLORS.grid },
        horzLines: { color: CHART_COLORS.grid },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: 'rgba(255, 255, 255, 0.2)',
          labelBackgroundColor: '#334155',
        },
        horzLine: {
          color: 'rgba(255, 255, 255, 0.2)',
          labelBackgroundColor: '#334155',
        },
      },
      rightPriceScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
        scaleMargins: { top: 0.1, bottom: 0.25 },
      },
      timeScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    chartRef.current = chart;

    // Candlestick series (v5 API)
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: CHART_COLORS.up,
      downColor: CHART_COLORS.down,
      borderUpColor: CHART_COLORS.up,
      borderDownColor: CHART_COLORS.down,
      wickUpColor: CHART_COLORS.up,
      wickDownColor: CHART_COLORS.down,
    });

    const candleData: CandlestickData<Time>[] = data.map((d) => ({
      time: d.date as Time,
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
    }));

    candleSeries.setData(candleData);

    // Volume series
    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });

    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    const volumeData: HistogramData<Time>[] = data.map((d) => ({
      time: d.date as Time,
      value: d.volume,
      color: d.close >= d.open
        ? 'rgba(38, 166, 154, 0.3)'
        : 'rgba(239, 83, 80, 0.3)',
    }));

    volumeSeries.setData(volumeData);

    // LRC lines
    if (lrcData && lrcData.length > 0) {
      const lrcHighLine = chart.addSeries(LineSeries, {
        color: CHART_COLORS.lrcHigh,
        lineWidth: 2,
        title: 'LRC Yuksek',
      });
      lrcHighLine.setData(
        lrcData.map((d) => ({ time: d.date as Time, value: d.lrcHighReg }))
      );

      const lrcLowLine = chart.addSeries(LineSeries, {
        color: CHART_COLORS.lrcLow,
        lineWidth: 2,
        title: 'LRC Dusuk',
      });
      lrcLowLine.setData(
        lrcData.map((d) => ({ time: d.date as Time, value: d.lrcLowReg }))
      );

      const lrcUpperLine = chart.addSeries(LineSeries, {
        color: CHART_COLORS.lrcUpper,
        lineWidth: 1,
        title: 'LRC Ust Bant',
      });
      lrcUpperLine.setData(
        lrcData.map((d) => ({ time: d.date as Time, value: d.lrcUpperReg }))
      );

      const lrcLowerLine = chart.addSeries(LineSeries, {
        color: CHART_COLORS.lrcLower,
        lineWidth: 1,
        title: 'LRC Alt Bant',
      });
      lrcLowerLine.setData(
        lrcData.map((d) => ({ time: d.date as Time, value: d.lrcLowerDev }))
      );
    }

    // SMA line
    if (smaData && smaData.length > 0) {
      const smaLine = chart.addSeries(LineSeries, {
        color: CHART_COLORS.sma,
        lineWidth: 2,
        title: 'SMA',
      });
      smaLine.setData(
        smaData.map((d) => ({ time: d.date as Time, value: d.value }))
      );
    }

    // EMA line
    if (emaData && emaData.length > 0) {
      const emaLine = chart.addSeries(LineSeries, {
        color: CHART_COLORS.ema,
        lineWidth: 2,
        title: 'EMA',
      });
      emaLine.setData(
        emaData.map((d) => ({ time: d.date as Time, value: d.value }))
      );
    }

    // Bollinger Bands
    if (bbData && bbData.length > 0) {
      const bbUpper = chart.addSeries(LineSeries, {
        color: CHART_COLORS.bbUpper,
        lineWidth: 1,
        title: 'BB Ust',
      });
      bbUpper.setData(
        bbData.map((d) => ({ time: d.date as Time, value: d.upper }))
      );

      const bbMiddle = chart.addSeries(LineSeries, {
        color: CHART_COLORS.bbMiddle,
        lineWidth: 2,
        title: 'BB Orta',
      });
      bbMiddle.setData(
        bbData.map((d) => ({ time: d.date as Time, value: d.middle }))
      );

      const bbLower = chart.addSeries(LineSeries, {
        color: CHART_COLORS.bbLower,
        lineWidth: 1,
        title: 'BB Alt',
      });
      bbLower.setData(
        bbData.map((d) => ({ time: d.date as Time, value: d.lower }))
      );
    }

    // Buy/Sell markers from trades
    if (trades.length > 0) {
      const markers: { time: string; position: 'belowBar' | 'aboveBar'; color: string; shape: 'arrowUp' | 'arrowDown'; text: string }[] = [];
      for (const trade of trades) {
        markers.push({
          time: trade.entryDate,
          position: 'belowBar',
          color: CHART_COLORS.buySignal,
          shape: 'arrowUp',
          text: 'AL',
        });
        if (trade.exitDate) {
          markers.push({
            time: trade.exitDate,
            position: 'aboveBar',
            color: CHART_COLORS.sellSignal,
            shape: 'arrowDown',
            text: 'SAT',
          });
        }
      }

      markers.sort((a, b) => a.time.localeCompare(b.time));

      const seriesMarkers = createSeriesMarkers(
        candleSeries,
        markers.map((m) => ({
          time: m.time as Time,
          position: m.position,
          color: m.color,
          shape: m.shape,
          text: m.text,
        }))
      );
    }

    // Crosshair move callback
    if (onCrosshairMove) {
      chart.subscribeCrosshairMove((param) => {
        if (!param.time || !param.point) {
          onCrosshairMove(null);
          return;
        }
        const seriesData = param.seriesData.get(candleSeries) as CandlestickData<Time> | undefined;
        if (seriesData) {
          onCrosshairMove({
            date: param.time as string,
            price: seriesData.close,
          });
        }
      });
    }

    // Auto resize
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        chart.applyOptions({ width });
      }
    });

    resizeObserver.observe(container);

    // Fit content
    chart.timeScale().fitContent();

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [data, trades, lrcData, smaData, emaData, bbData, height, onCrosshairMove]);

  useEffect(() => {
    const cleanup = buildChart();
    return () => cleanup?.();
  }, [buildChart]);

  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/50"
        style={{ height }}
      >
        <p className="text-sm text-slate-500">Grafik verisi bulunamadı</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/50 overflow-hidden">
      <div ref={chartContainerRef} />
    </div>
  );
}
