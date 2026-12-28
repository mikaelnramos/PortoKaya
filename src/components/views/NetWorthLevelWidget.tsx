import React, { useState } from 'react';
import { Asset, Liability, Transaction } from '../../types/wealth';
import { getNetWorthLevel, getWeeklyStreakDots } from '../../utils/savvrFeatures';
import { buildComprehensiveBalanceSheet, evaluateFinancialHealth } from '../../utils/wealthCalculations';
import { usePrivacy } from '../../utils/PrivacyContext';
import { Trophy, ShieldCheck, ChevronDown, ChevronUp, Check, Flame } from 'lucide-react';

interface NetWorthLevelWidgetProps {
  assets: Asset[];
  liabilities: Liability[];
  transactions: Transaction[];
  netWorth: number;
  onOpenBalanceSheet: () => void;
  layout?: 'row' | 'bento';
}

export const NetWorthLevelWidget: React.FC<NetWorthLevelWidgetProps> = ({
  assets,
  liabilities,
  transactions,
  netWorth,
  onOpenBalanceSheet,
  layout = 'row',
}) => {
  const { displayIDR } = usePrivacy();
  const [showRoadmap, setShowRoadmap] = useState(false);

  const levelInfo = getNetWorthLevel(netWorth);
  const weeklyDots = getWeeklyStreakDots(transactions);

  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const latestTxMonth = transactions[0]?.date?.slice(0, 7) || currentMonthKey;
  const balanceSheet = buildComprehensiveBalanceSheet(assets, liabilities, transactions, latestTxMonth);
  const health = evaluateFinancialHealth(balanceSheet);

  const scoreColor =
    health.score >= 80
      ? 'text-emerald-600 bg-emerald-50 border-emerald-200'
      : health.score >= 60
      ? 'text-amber-600 bg-amber-50 border-amber-200'
      : 'text-rose-600 bg-rose-50 border-rose-200';

  const loggedThisWeek = weeklyDots.filter((d) => d.logged).length;

  if (layout === 'bento') {
    return (
      <div className="flex flex-col gap-4 sm:gap-5 h-full">
        {/* Bento Tile A: Net Worth Level + Health Score */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/60 flex items-center justify-center shrink-0">
                <Trophy className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 whitespace-nowrap">
                    Lv.{levelInfo.current.level} · {levelInfo.current.title}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{levelInfo.current.tagline}</p>
              </div>
            </div>

            <div
              className={`w-12 h-12 rounded-2xl border flex flex-col items-center justify-center shrink-0 ${scoreColor}`}
              title={`Skor Kesehatan: ${health.score}/100 (${health.status})`}
            >
              <span className="text-base font-bold font-mono leading-none tabular-nums">
                {health.score}
              </span>
              <span className="text-[8px] font-semibold opacity-75 mt-0.5">/100</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-500"
                style={{ width: `${Math.max(4, levelInfo.progressPercent)}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-mono font-medium text-slate-600 tabular-nums truncate">
                {levelInfo.progressPercent.toFixed(0)}% ke {levelInfo.next ? `Lv.${levelInfo.next.level}` : 'Puncak'}
              </span>
              {levelInfo.next ? (
                <span className="font-mono text-slate-400 tabular-nums shrink-0">
                  Sisa {displayIDR(levelInfo.remainingToNext, true)}
                </span>
              ) : (
                <span className="font-semibold text-emerald-700 shrink-0">Maksimal</span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 text-[11px]">
            <button
              type="button"
              onClick={onOpenBalanceSheet}
              className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Evaluasi {health.status} →</span>
            </button>
            <button
              type="button"
              onClick={() => setShowRoadmap((prev) => !prev)}
              className="inline-flex items-center gap-0.5 text-slate-500 hover:text-slate-800 font-medium cursor-pointer"
            >
              <span>Peta Level</span>
              {showRoadmap ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {showRoadmap && (
            <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-0.5">
              {levelInfo.allLevels.map((lv) => {
                const reached = netWorth >= lv.minAmount;
                const isCurrent = lv.level === levelInfo.current.level;
                return (
                  <div
                    key={lv.level}
                    className={`p-2 rounded-xl border text-[11px] transition-colors ${
                      isCurrent
                        ? 'bg-blue-50/70 border-blue-500'
                        : reached
                        ? 'bg-white border-emerald-200/80'
                        : 'bg-slate-50/70 border-slate-200/60 opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-slate-700">Lv.{lv.level}</span>
                      {reached && <Check className="w-3 h-3 text-emerald-600" />}
                    </div>
                    <p className="font-semibold text-slate-900 truncate mt-0.5">{lv.title}</p>
                    <p className="text-[10px] font-mono text-slate-500 tabular-nums">
                      {displayIDR(lv.minAmount, true)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bento Tile B: Weekly Activity Streak */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-500" />
              Aktif Minggu Ini
            </span>
            <span className="text-[11px] font-mono font-semibold text-slate-500 tabular-nums">
              {loggedThisWeek}/7 hari
            </span>
          </div>
          <div className="flex items-center justify-between gap-1">
            {weeklyDots.map((dot) => (
              <div key={dot.dateKey} className="flex flex-col items-center gap-1">
                <div
                  title={`${dot.fullLabel} (${dot.dateKey})${dot.logged ? ' · Sudah dicatat' : ''}`}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors border ${
                    dot.logged
                      ? 'bg-blue-600 text-white border-blue-600'
                      : dot.isToday
                      ? 'bg-amber-50 text-amber-700 border-amber-400 border-dashed'
                      : dot.isFuture
                      ? 'bg-slate-50/70 text-slate-300 border-slate-200/70'
                      : 'bg-slate-50 text-slate-400 border-slate-200'
                  }`}
                >
                  {dot.logged ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                  ) : (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        dot.isToday ? 'bg-amber-500' : dot.isFuture ? 'bg-slate-200' : 'bg-slate-300'
                      }`}
                    />
                  )}
                </div>
                <span
                  className={`text-[10px] font-medium ${
                    dot.isToday ? 'text-amber-700 font-bold' : 'text-slate-400'
                  }`}
                >
                  {dot.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/75 p-5 sm:p-6 space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: Net Worth Level Map */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/60 flex items-center justify-center shrink-0">
                <Trophy className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 whitespace-nowrap">
                    Lv.{levelInfo.current.level} · {levelInfo.current.title}
                  </span>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap">
                    dari 10 Level
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{levelInfo.current.tagline}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowRoadmap((prev) => !prev)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 text-[11px] font-medium flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
            >
              <span>Peta Level</span>
              {showRoadmap ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Slim Refined Progress Bar */}
          <div className="space-y-1.5">
            <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                style={{ width: `${Math.max(3, levelInfo.progressPercent)}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-mono font-medium text-slate-600 tabular-nums">
                {levelInfo.progressPercent.toFixed(0)}% menuju{' '}
                {levelInfo.next ? `Lv.${levelInfo.next.level} ${levelInfo.next.title}` : 'Puncak'}
              </span>
              {levelInfo.next ? (
                <span className="font-mono text-slate-400 tabular-nums">
                  Sisa {displayIDR(levelInfo.remainingToNext, true)}
                </span>
              ) : (
                <span className="font-semibold text-emerald-700">Level Maksimal</span>
              )}
            </div>
          </div>
        </div>

        {/* Middle: Weekly 7-Day Streak Dots */}
        <div className="lg:col-span-3 lg:border-l lg:border-slate-100 lg:pl-6 space-y-2.5 pt-4 border-t border-slate-100 lg:pt-0 lg:border-t-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              Aktif Minggu Ini
            </span>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              {loggedThisWeek}/7 hari
            </span>
          </div>
          <div className="flex items-center justify-between gap-1">
            {weeklyDots.map((dot) => (
              <div key={dot.dateKey} className="flex flex-col items-center gap-1">
                <div
                  title={`${dot.fullLabel} (${dot.dateKey})${dot.logged ? ' · Sudah dicatat' : ''}`}
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors border ${
                    dot.logged
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : dot.isToday
                      ? 'bg-amber-50 text-amber-700 border-amber-400 border-dashed'
                      : dot.isFuture
                      ? 'bg-slate-50/70 text-slate-300 border-slate-200/70'
                      : 'bg-slate-50 text-slate-400 border-slate-200'
                  }`}
                >
                  {dot.logged ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                  ) : (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        dot.isToday ? 'bg-amber-500' : dot.isFuture ? 'bg-slate-200' : 'bg-slate-300'
                      }`}
                    />
                  )}
                </div>
                <span
                  className={`text-[10px] font-medium ${
                    dot.isToday ? 'text-amber-700 font-semibold' : 'text-slate-400'
                  }`}
                >
                  {dot.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Financial Health Score (0-100) */}
        <div className="lg:col-span-3 lg:border-l lg:border-slate-100 lg:pl-6 flex items-center justify-between gap-3 pt-4 border-t border-slate-100 lg:pt-0 lg:border-t-0">
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Skor Kesehatan
            </span>
            <p className="text-[11px] text-slate-500">{health.status}</p>
            <button
              type="button"
              onClick={onOpenBalanceSheet}
              className="text-[11px] font-medium text-emerald-700 hover:text-emerald-800 hover:underline pt-0.5 cursor-pointer"
            >
              Lihat evaluasi →
            </button>
          </div>
          <div
            className={`w-14 h-14 rounded-2xl border flex flex-col items-center justify-center shrink-0 ${scoreColor}`}
          >
            <span className="text-xl font-bold font-mono leading-none tabular-nums">
              {health.score}
            </span>
            <span className="text-[9px] font-semibold opacity-70 mt-0.5">/100</span>
          </div>
        </div>
      </div>

      {/* Expandable 10-Level Roadmap */}
      {showRoadmap && (
        <div className="pt-5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {levelInfo.allLevels.map((lv) => {
            const reached = netWorth >= lv.minAmount;
            const isCurrent = lv.level === levelInfo.current.level;
            return (
              <div
                key={lv.level}
                className={`p-3 rounded-xl border text-xs transition-colors ${
                  isCurrent
                    ? 'bg-emerald-50/70 border-emerald-500 ring-1 ring-emerald-500/20'
                    : reached
                    ? 'bg-white border-emerald-200/80'
                    : 'bg-slate-50/70 border-slate-200/60 opacity-65'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-slate-700">Lv.{lv.level}</span>
                  {reached && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
                <p className="font-semibold text-slate-900 truncate mt-0.5">{lv.title}</p>
                <p className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">
                  {displayIDR(lv.minAmount, true)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
