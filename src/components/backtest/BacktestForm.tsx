// ============================================================
// BIST Analiz — BacktestForm Component
// ============================================================

'use client';

import { useState, useCallback } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import type { BacktestConfig, IndicatorType, StrategyType, TimeframeKey } from '@/lib/types';
import { INDICATOR_SPECS, STRATEGY_SPECS, BIST_STOCKS, TIMEFRAMES } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface BacktestFormProps {
  config: BacktestConfig;
  onConfigChange: (config: Partial<BacktestConfig>) => void;
  onSubmit: () => void;
  loading: boolean;
  onReset: () => void;
}

export function BacktestForm({ config, onConfigChange, onSubmit, loading, onReset }: BacktestFormProps) {
  const currentIndicatorSpec = INDICATOR_SPECS.find(s => s.type === config.indicator);
  const currentStrategySpec = STRATEGY_SPECS.find(s => s.type === config.strategy);

  const handleIndicatorParamChange = (name: string, value: number) => {
    onConfigChange({
      indicatorParams: { ...config.indicatorParams, [name]: value },
    });
  };

  const handleStrategyParamChange = (name: string, value: number) => {
    onConfigChange({
      strategyParams: { ...config.strategyParams, [name]: value },
    });
  };

  return (
    <div className="space-y-4 rounded-lg border border-slate-800 bg-slate-900/50 p-4">
      <h3 className="text-sm font-semibold text-slate-200">Backtest Ayarları</h3>

      {/* Symbol Selection */}
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-400">Hisse Senedi</label>
        <select
          value={config.symbol}
          onChange={(e) => onConfigChange({ symbol: e.target.value })}
          className="w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500"
        >
          {Object.entries(BIST_STOCKS).map(([symbol, name]) => (
            <option key={symbol} value={symbol}>
              {symbol.replace('.IS', '')} — {name}
            </option>
          ))}
        </select>
      </div>

      {/* Timeframe */}
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-400">Zaman Dilimi</label>
        <div className="flex gap-2">
          {(Object.entries(TIMEFRAMES) as [TimeframeKey, string][]).map(([key, label]) => (
            <button
              key={key}
              onClick={() => onConfigChange({ timeframe: key })}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                config.timeframe === key
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Indicator Selection */}
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-400">Gösterge</label>
        <select
          value={config.indicator}
          onChange={(e) => {
            const type = e.target.value as IndicatorType;
            const spec = INDICATOR_SPECS.find(s => s.type === type);
            const defaultParams: Record<string, number> = {};
            spec?.params.forEach(p => { defaultParams[p.name] = p.default; });
            onConfigChange({ indicator: type, indicatorParams: defaultParams });
          }}
          className="w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500"
        >
          {INDICATOR_SPECS.map(spec => (
            <option key={spec.type} value={spec.type}>
              {spec.displayName}
            </option>
          ))}
        </select>
      </div>

      {/* Indicator Parameters */}
      {currentIndicatorSpec && currentIndicatorSpec.params.length > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-400">Gösterge Parametreleri</label>
          {currentIndicatorSpec.params.map(param => (
            <div key={param.name} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">{param.label}</span>
                <span className="text-xs font-mono text-blue-400">
                  {config.indicatorParams[param.name] ?? param.default}
                </span>
              </div>
              <input
                type="range"
                min={param.min}
                max={param.max}
                step={param.step ?? 1}
                value={config.indicatorParams[param.name] ?? param.default}
                onChange={(e) => handleIndicatorParamChange(param.name, Number(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>
          ))}
        </div>
      )}

      {/* Strategy Selection */}
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-400">Strateji</label>
        <select
          value={config.strategy}
          onChange={(e) => {
            const type = e.target.value as StrategyType;
            const spec = STRATEGY_SPECS.find(s => s.type === type);
            const defaultParams: Record<string, number> = {};
            spec?.params.forEach(p => { defaultParams[p.name] = p.default; });
            onConfigChange({ strategy: type, strategyParams: defaultParams });
          }}
          className="w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500"
        >
          {STRATEGY_SPECS.map(spec => (
            <option key={spec.type} value={spec.type}>
              {spec.displayName}
            </option>
          ))}
        </select>
      </div>

      {/* Strategy Parameters */}
      {currentStrategySpec && currentStrategySpec.params.length > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-400">Strateji Parametreleri</label>
          {currentStrategySpec.params.map(param => (
            <div key={param.name} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">{param.label}</span>
                <span className="text-xs font-mono text-blue-400">
                  {config.strategyParams[param.name] ?? param.default}%
                </span>
              </div>
              <input
                type="range"
                min={param.min}
                max={param.max}
                step={param.step ?? 1}
                value={config.strategyParams[param.name] ?? param.default}
                onChange={(e) => handleStrategyParamChange(param.name, Number(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>
          ))}
        </div>
      )}

      {/* Initial Capital */}
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-400">Başlangıç Sermayesi (₺)</label>
        <input
          type="number"
          value={config.initialCapital}
          onChange={(e) => onConfigChange({ initialCapital: Number(e.target.value) })}
          className="w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2">
        <button
          onClick={onSubmit}
          disabled={loading}
          className={cn(
            'flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors',
            loading
              ? 'cursor-not-allowed bg-blue-600/50 text-blue-300'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          )}
        >
          <Play className="h-4 w-4" />
          {loading ? 'Çalışıyor...' : 'Backtest Çalıştır'}
        </button>
        <button
          onClick={onReset}
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-400 transition-colors hover:bg-slate-800"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
