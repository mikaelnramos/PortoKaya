import React, { useState } from 'react';
import { Asset, AssetCategory } from '../../types/wealth';
import { getAssetCategoryLabel } from '../../utils/wealthCalculations';
import { usePrivacy } from '../../utils/PrivacyContext';

interface AssetDonutChartProps {
  assets: Asset[];
}

interface Segment {
  id: string;
  label: string;
  value: number;
  color: string;
  percentage: number;
}

const CATEGORY_COLORS: Record<AssetCategory, string> = {
  cash_equivalents: '#3b82f6', // Royal Sky Blue
  capital_market: '#1cc9a0',   // Mint Teal
  crypto_gold: '#f1b834',      // Warm Amber Gold
  pension_insurance: '#ea5a13',// Tangerine Orange
  real_estate: '#7b3388',      // Deep Berry Purple
  vehicles_tangible: '#cbb08d',// Sand Taupe
};

export const AssetDonutChart: React.FC<AssetDonutChartProps> = ({ assets }) => {
  const { displayIDR } = usePrivacy();
  const [viewMode, setViewMode] = useState<'category' | 'macro'>('category');
  const [hoveredSegment, setHoveredSegment] = useState<Segment | null>(null);

  const totalAssets = assets.reduce((sum, a) => sum + (a.currentValue || 0), 0);

  // Prepare Segments based on View Mode
  let segments: Segment[] = [];

  if (viewMode === 'category') {
    const categoryTotals: Partial<Record<AssetCategory, number>> = {};
    for (const a of assets) {
      categoryTotals[a.category] = (categoryTotals[a.category] || 0) + a.currentValue;
    }

    segments = (Object.keys(CATEGORY_COLORS) as AssetCategory[])
      .map((cat) => {
        const value = categoryTotals[cat] || 0;
        return {
          id: cat,
          label: getAssetCategoryLabel(cat),
          value,
          color: CATEGORY_COLORS[cat],
          percentage: totalAssets > 0 ? (value / totalAssets) * 100 : 0,
        };
      })
      .filter((s) => s.value > 0)
      .sort((a, b) => b.value - a.value);
  } else {
    // Macro view: Aset Keuangan vs Properti & Riil
    const financialVal = assets
      .filter((a) => a.type === 'financial')
      .reduce((sum, a) => sum + a.currentValue, 0);
    const propertyVal = assets
      .filter((a) => a.type === 'property')
      .reduce((sum, a) => sum + a.currentValue, 0);

    segments = [
      {
        id: 'financial',
        label: 'Aset Keuangan (Kas, Saham, SBN, Emas)',
        value: financialVal,
        color: '#10b981',
        percentage: totalAssets > 0 ? (financialVal / totalAssets) * 100 : 0,
      },
      {
        id: 'property',
        label: 'Aset Properti & Riil (Rumah, Tanah, Mobil)',
        value: propertyVal,
        color: '#8b5cf6',
        percentage: totalAssets > 0 ? (propertyVal / totalAssets) * 100 : 0,
      },
    ].filter((s) => s.value > 0);
  }

  // Calculate SVG arc paths
  const size = 196;
  const center = size / 2;
  const radius = 72;
  const strokeWidth = 26;
  const circumference = 2 * Math.PI * radius;

  let currentOffset = 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
            Distribusi Aset
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Komposisi likuid vs properti riil
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg text-[11px] font-medium">
          <button
            type="button"
            onClick={() => {
              setViewMode('category');
              setHoveredSegment(null);
            }}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              viewMode === 'category'
                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Kategori
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode('macro');
              setHoveredSegment(null);
            }}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              viewMode === 'macro'
                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Makro
          </button>
        </div>
      </div>

      {/* Centered Donut with White Gaps & Floating Percentage Callouts */}
      <div className="flex flex-col items-center gap-4">
        <div className="flex justify-center relative shrink-0 w-[236px] h-[236px]">
          <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full rotate-[-90deg] overflow-visible">
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="transparent"
              stroke="#f1f5f9"
              strokeWidth={strokeWidth}
            />

            {segments.map((seg) => {
              const gap = segments.length > 1 ? 3 : 0;
              const segLen = (seg.percentage / 100) * circumference;
              const strokeDasharray = `${Math.max(0.5, segLen - gap)} ${circumference}`;
              const strokeDashoffset = -(currentOffset + gap / 2);
              currentOffset += segLen;

              const isHovered = hoveredSegment?.id === seg.id;

              return (
                <circle
                  key={seg.id}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="butt"
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredSegment(seg)}
                  onMouseLeave={() => setHoveredSegment(null)}
                />
              );
            })}
          </svg>

          {/* Floating % Pill Callouts */}
          {(() => {
            let acc = 0;
            return segments.map((seg) => {
              const startPct = acc;
              acc += seg.percentage;
              if (seg.percentage < 5) return null;
              const midDeg = -90 + ((startPct + seg.percentage / 2) / 100) * 360;
              const rad = (midDeg * Math.PI) / 180;
              const lx = center + (radius + 2) * Math.cos(rad);
              const ly = center + (radius + 2) * Math.sin(rad);
              return (
                <span
                  key={`pct-${seg.id}`}
                  style={{
                    left: `${(lx / size) * 100}%`,
                    top: `${(ly / size) * 100}%`,
                    color: seg.color,
                  }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-full bg-white shadow-sm border border-slate-100 text-[10px] font-extrabold font-mono leading-none"
                >
                  {Math.round(seg.percentage)}%
                </span>
              );
            });
          })()}

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-7">
            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider line-clamp-1">
              {hoveredSegment ? hoveredSegment.label : 'Total Aset'}
            </span>
            <span className="text-base font-bold text-slate-900 font-mono tabular-nums mt-0.5">
              {hoveredSegment
                ? displayIDR(hoveredSegment.value, true)
                : displayIDR(totalAssets, true)}
            </span>
            <span className="text-[11px] font-semibold text-blue-600 font-mono tabular-nums">
              {hoveredSegment
                ? `${hoveredSegment.percentage.toFixed(1)}%`
                : `${assets.length} aset`}
            </span>
          </div>
        </div>

        <div className="w-full divide-y divide-slate-100">
          {segments.map((seg) => {
            const isHovered = hoveredSegment?.id === seg.id;
            return (
              <div
                key={seg.id}
                onMouseEnter={() => setHoveredSegment(seg)}
                onMouseLeave={() => setHoveredSegment(null)}
                className={`flex items-center justify-between gap-2 py-2 px-1.5 rounded-md transition-colors cursor-pointer ${
                  isHovered ? 'bg-slate-50' : ''
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="text-xs font-medium text-slate-700 truncate">
                    {seg.label}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                    {seg.percentage.toFixed(1)}%
                  </span>
                  <span className="text-xs font-semibold text-slate-900 font-mono tabular-nums min-w-[66px] text-right">
                    {displayIDR(seg.value, true)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
