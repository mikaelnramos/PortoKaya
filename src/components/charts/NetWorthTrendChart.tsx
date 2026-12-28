import React, { useState } from 'react';
import { formatIDR } from '../../utils/wealthCalculations';
import { usePrivacy } from '../../utils/PrivacyContext';

interface DataPoint {
  monthKey: string;
  label: string;
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
}

interface NetWorthTrendChartProps {
  data: DataPoint[];
}

export const NetWorthTrendChart: React.FC<NetWorthTrendChartProps> = ({ data }) => {
  const { displayIDR, isPrivacyMode } = usePrivacy();
  const [range, setRange] = useState<'3m' | '6m' | 'all'>('all');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Filter based on range
  const filteredData = React.useMemo(() => {
    if (range === '3m') return data.slice(-3);
    if (range === '6m') return data.slice(-6);
    return data;
  }, [data, range]);

  if (filteredData.length === 0) {
    return null;
  }

  // Calculate scales
  const width = 640;
  const height = 260;
  const padding = { top: 25, right: 30, bottom: 40, left: 80 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxVal = Math.max(...filteredData.map((d) => d.totalAssets)) * 1.08;
  const minVal = 0;

  const getX = (index: number) => {
    if (filteredData.length === 1) return padding.left + chartWidth / 2;
    return padding.left + (index / (filteredData.length - 1)) * chartWidth;
  };

  const getY = (value: number) => {
    const ratio = (value - minVal) / (maxVal - minVal || 1);
    return padding.top + chartHeight - ratio * chartHeight;
  };

  // Generate SVG path strings
  const netWorthPoints = filteredData.map((d, i) => `${getX(i)},${getY(d.netWorth)}`);
  const assetPoints = filteredData.map((d, i) => `${getX(i)},${getY(d.totalAssets)}`);
  const liabPoints = filteredData.map((d, i) => `${getX(i)},${getY(d.totalLiabilities)}`);

  const netWorthAreaPath = `M ${getX(0)},${getY(0)} L ${netWorthPoints.join(' L ')} L ${getX(
    filteredData.length - 1
  )},${getY(0)} Z`;

  // Gridlines for Y-axis (4 levels)
  const yTicks = [0, 0.33, 0.66, 1].map((pct) => {
    const val = minVal + pct * (maxVal - minVal);
    return {
      value: val,
      y: getY(val),
    };
  });

  const activeIndex = hoveredIndex !== null ? hoveredIndex : filteredData.length - 1;
  const activePoint = filteredData[activeIndex];

  const firstPoint = filteredData[0];
  const lastPoint = filteredData[filteredData.length - 1];
  const netWorthDelta = lastPoint.netWorth - firstPoint.netWorth;
  const netWorthGrowthPercent =
    firstPoint.netWorth > 0 ? (netWorthDelta / firstPoint.netWorth) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
              Pertumbuhan Kekayaan Bersih
            </h3>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span
              className={`text-xs font-mono font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                netWorthDelta >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {netWorthDelta >= 0 ? '+' : ''}
              {netWorthGrowthPercent.toFixed(1)}%
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Tren akumulasi aset dikurangi sisa liabilitas
          </p>
        </div>

        {/* Range Buttons */}
        <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg text-[11px] font-medium self-start sm:self-auto">
          {(['3m', '6m', 'all'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRange(r);
                setHoveredIndex(null);
              }}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                range === r
                  ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {r === '3m' ? '3 Bln' : r === '6m' ? '6 Bln' : 'Semua'}
            </button>
          ))}
        </div>
      </div>

      {/* Clean Hairline Summary Strip */}
      <div className="grid grid-cols-3 gap-4 py-3 border-y border-slate-100">
        <div>
          <span className="text-[11px] text-slate-400 block">Kekayaan Bersih</span>
          <span className="text-sm sm:text-base font-bold text-emerald-600 font-mono tabular-nums">
            {displayIDR(activePoint.netWorth, true)}
          </span>
        </div>
        <div>
          <span className="text-[11px] text-slate-400 block">Total Aset</span>
          <span className="text-sm sm:text-base font-bold text-slate-900 font-mono tabular-nums">
            {displayIDR(activePoint.totalAssets, true)}
          </span>
        </div>
        <div>
          <span className="text-[11px] text-slate-400 block">Total Liabilitas</span>
          <span className="text-sm sm:text-base font-bold text-rose-600 font-mono tabular-nums">
            {displayIDR(activePoint.totalLiabilities, true)}
          </span>
        </div>
      </div>

      {/* Responsive SVG Chart */}
      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
        >
          <defs>
            <linearGradient id="netWorthGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid lines */}
          {yTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={padding.left}
                y1={tick.y}
                x2={width - padding.right}
                y2={tick.y}
                stroke="#e2e8f0"
                strokeDasharray="4 4"
                strokeWidth={1}
              />
              <text
                x={padding.left - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="text-[10px] fill-slate-400 font-mono tabular-nums"
              >
                {isPrivacyMode ? '•••' : formatIDR(tick.value, true)}
              </text>
            </g>
          ))}

          {/* Area fill for Net Worth */}
          <path d={netWorthAreaPath} fill="url(#netWorthGradient)" />

          {/* Total Assets Line */}
          <polyline
            fill="none"
            stroke="#64748b"
            strokeWidth={2}
            strokeDasharray="4 3"
            points={assetPoints.join(' ')}
          />

          {/* Total Liabilities Line */}
          <polyline
            fill="none"
            stroke="#f43f5e"
            strokeWidth={1.5}
            strokeDasharray="3 3"
            points={liabPoints.join(' ')}
          />

          {/* Net Worth Primary Line */}
          <polyline
            fill="none"
            stroke="#10b981"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            points={netWorthPoints.join(' ')}
          />

          {/* X Axis Labels & Points */}
          {filteredData.map((d, i) => {
            const cx = getX(i);
            const cy = getY(d.netWorth);
            const isHovered = activeIndex === i;

            return (
              <g key={d.monthKey}>
                {/* Vertical Cursor on active */}
                {isHovered && (
                  <line
                    x1={cx}
                    y1={padding.top}
                    x2={cx}
                    y2={height - padding.bottom}
                    stroke="#10b981"
                    strokeWidth={1.5}
                    strokeDasharray="2 2"
                  />
                )}

                {/* Point circle */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 6 : 4}
                  fill="#ffffff"
                  stroke="#10b981"
                  strokeWidth={isHovered ? 3 : 2}
                  className="transition-all duration-200"
                />

                {/* Month label */}
                <text
                  x={cx}
                  y={height - padding.bottom + 20}
                  textAnchor="middle"
                  className={`text-[11px] font-medium font-mono ${
                    isHovered ? 'fill-slate-900 font-bold' : 'fill-slate-500'
                  }`}
                >
                  {d.label}
                </text>

                {/* Transparent hit area for hover */}
                <rect
                  x={cx - (chartWidth / (filteredData.length || 1)) / 2}
                  y={padding.top}
                  width={chartWidth / (filteredData.length || 1)}
                  height={chartHeight}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(i)}
                  onTouchStart={() => setHoveredIndex(i)}
                />
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-5 mt-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-emerald-500 inline-block" />
            <span className="font-semibold text-slate-800">Kekayaan Bersih (Net Worth)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-slate-500 border-t border-dashed border-slate-500 inline-block" />
            <span>Total Aset</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-rose-500 border-t border-dotted border-rose-500 inline-block" />
            <span>Total Liabilitas (Hutang)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
