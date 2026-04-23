// ============================================================
// BIST Analiz — ScreenerFilters Component
// ============================================================

'use client';

import type { ScreenerFilter } from '@/lib/types';
import { BIST_SECTORS } from '@/lib/constants';

interface ScreenerFiltersProps {
  filters: ScreenerFilter;
  onFilterChange: (filters: Partial<ScreenerFilter>) => void;
  onApply: () => void;
  onReset: () => void;
}

export function ScreenerFilters({ filters, onFilterChange, onApply, onReset }: ScreenerFiltersProps) {
  return (
    <div className="space-y-4 rounded-lg border border-slate-800 bg-slate-900/50 p-4">
      <h3 className="text-sm font-semibold text-slate-200">Filtreler</h3>

      {/* Sector */}
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-400">Sektör</label>
        <select
          value={filters.sector || ''}
          onChange={(e) => onFilterChange({ sector: e.target.value || undefined })}
          className="w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500"
        >
          <option value="">Tümü</option>
          {BIST_SECTORS.map(sector => (
            <option key={sector} value={sector}>{sector}</option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-400">Fiyat Aralığı (₺)</label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice ?? ''}
            onChange={(e) => onFilterChange({ minPrice: e.target.value ? Number(e.target.value) : undefined })}
            className="w-1/2 rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500"
          />
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice ?? ''}
            onChange={(e) => onFilterChange({ maxPrice: e.target.value ? Number(e.target.value) : undefined })}
            className="w-1/2 rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Change Percent Range */}
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-400">Değişim (%)</label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min %"
            value={filters.minChangePercent ?? ''}
            onChange={(e) => onFilterChange({ minChangePercent: e.target.value ? Number(e.target.value) : undefined })}
            className="w-1/2 rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500"
          />
          <input
            type="number"
            placeholder="Max %"
            value={filters.maxChangePercent ?? ''}
            onChange={(e) => onFilterChange({ maxChangePercent: e.target.value ? Number(e.target.value) : undefined })}
            className="w-1/2 rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Min Volume */}
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-400">Minimum Hacim</label>
        <input
          type="number"
          placeholder="Minimum hacim"
          value={filters.minVolume ?? ''}
          onChange={(e) => onFilterChange({ minVolume: e.target.value ? Number(e.target.value) : undefined })}
          className="w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500"
        />
      </div>

      {/* Sort By */}
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-400">Sıralama</label>
        <div className="flex gap-2">
          <select
            value={filters.sortBy || 'changePercent'}
            onChange={(e) => onFilterChange({ sortBy: e.target.value })}
            className="flex-1 rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500"
          >
            <option value="changePercent">Değişim (%)</option>
            <option value="price">Fiyat</option>
            <option value="volume">Hacim</option>
            <option value="marketCap">Piyasa Değeri</option>
            <option value="name">İsim</option>
          </select>
          <select
            value={filters.sortOrder || 'desc'}
            onChange={(e) => onFilterChange({ sortOrder: e.target.value as 'asc' | 'desc' })}
            className="rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500"
          >
            <option value="desc">Azalan</option>
            <option value="asc">Artan</option>
          </select>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2">
        <button
          onClick={onApply}
          className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Filtrele
        </button>
        <button
          onClick={onReset}
          className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-400 transition-colors hover:bg-slate-800"
        >
          Sıfırla
        </button>
      </div>
    </div>
  );
}
