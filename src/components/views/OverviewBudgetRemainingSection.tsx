import React, { useState, useMemo } from 'react';
import { MonthlyBudget, Transaction } from '../../types/wealth';
import { calculateBudgetProgress } from '../../utils/calendarBudgetCalculations';
import { usePrivacy } from '../../utils/PrivacyContext';
import {
  PieChart,
  Wallet,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Plus,
  ShoppingBag,
  Home,
  Car,
  Coffee,
  CreditCard,
  TrendingUp,
} from 'lucide-react';

interface OverviewBudgetRemainingSectionProps {
  budgets?: MonthlyBudget[];
  transactions: Transaction[];
  onNavigateTab: (tab: 'dashboard' | 'assets' | 'liabilities' | 'transactions' | 'balancesheet' | 'goals' | 'calendar' | 'budget') => void;
  onAddTransaction?: (category?: string) => void;
  className?: string;
}

// Icon mapper based on category name keyword
function getCategoryIcon(category: string) {
  const cat = category.toLowerCase();
  if (cat.includes('rumah') || cat.includes('dapur') || cat.includes('anak')) return Home;
  if (cat.includes('kpr')) return Home;
  if (cat.includes('kendaraan') || cat.includes('mobil') || cat.includes('motor') || cat.includes('transport') || cat.includes('bensin')) return Car;
  if (cat.includes('gaya hidup') || cat.includes('kuliner') || cat.includes('kopi') || cat.includes('makan')) return Coffee;
  if (cat.includes('kartu kredit') || cat.includes('hutang') || cat.includes('pinjaman')) return CreditCard;
  if (cat.includes('investasi') || cat.includes('saham') || cat.includes('reksadana')) return TrendingUp;
  if (cat.includes('belanja') || cat.includes('shopping')) return ShoppingBag;
  return Wallet;
}

export const OverviewBudgetRemainingSection: React.FC<OverviewBudgetRemainingSectionProps> = ({
  budgets = [],
  transactions,
  onNavigateTab,
  onAddTransaction,
  className = '',
}) => {
  const { displayIDR } = usePrivacy();

  // Determine available month keys
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    budgets.forEach((b) => set.add(b.monthKey));
    transactions.forEach((t) => set.add(t.date.slice(0, 7)));
    const arr = Array.from(set).sort().reverse();
    return arr.length > 0 ? arr : ['2026-03'];
  }, [budgets, transactions]);

  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(() => {
    if (budgets.length > 0) {
      const active = budgets.find((b) => b.monthKey === '2026-03');
      return active ? active.monthKey : budgets[0].monthKey;
    }
    return '2026-03';
  });

  const [filterMode, setFilterMode] = useState<'all' | 'warning_only'>('all');

  const monthLabel = useMemo(() => {
    const [y, m] = selectedMonthKey.split('-');
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    const monthIndex = parseInt(m, 10) - 1;
    return `${months[monthIndex] || m} ${y}`;
  }, [selectedMonthKey]);

  const budgetProgress = useMemo(() => {
    return calculateBudgetProgress(budgets, transactions, selectedMonthKey);
  }, [budgets, transactions, selectedMonthKey]);

  const daysInfo = useMemo(() => {
    const [yearStr, monthStr] = selectedMonthKey.split('-');
    const y = parseInt(yearStr, 10);
    const m = parseInt(monthStr, 10);
    const daysInMonth = new Date(y, m, 0).getDate();
    const now = new Date();
    const isCurrentRealMonth = now.getFullYear() === y && now.getMonth() + 1 === m;
    const currentDay = isCurrentRealMonth ? now.getDate() : 15;
    const daysRemaining = Math.max(1, daysInMonth - currentDay);
    return { daysInMonth, daysRemaining, isCurrentRealMonth };
  }, [selectedMonthKey]);

  const displayedItems = useMemo(() => {
    if (filterMode === 'warning_only') {
      return budgetProgress.items.filter(
        (i) => i.status === 'warning' || i.status === 'danger' || i.isOverBudget
      );
    }
    return budgetProgress.items;
  }, [budgetProgress.items, filterMode]);

  const warningCount = budgetProgress.items.filter(
    (i) => i.status === 'warning' || i.status === 'danger'
  ).length;

  return (
    <section
      className={`bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-6 ${className}`}
    >
      {/* Clean Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 border border-teal-200/60 flex items-center justify-center shrink-0">
            <PieChart className="w-4.5 h-4.5 stroke-[2]" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Sisa Anggaran Pos Pengeluaran
              </h3>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="text-xs font-medium text-slate-500 font-mono">
                {monthLabel}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Pantau sisa kuota belanja dan batas aman per kategori bulan ini
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {availableMonths.length > 1 && (
            <select
              value={selectedMonthKey}
              onChange={(e) => setSelectedMonthKey(e.target.value)}
              aria-label="Pilih bulan anggaran"
              className="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-500"
            >
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => onNavigateTab('budget')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 px-3 py-1.5 rounded-lg hover:bg-emerald-50 transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <span>Kelola Anggaran</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Airy Hairline-Separated Summary Strip (No Nested Dark Banner) */}
      {budgetProgress.items.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pb-5 border-b border-slate-100">
          <div className="md:col-span-5 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Total Sisa Kuota Bulan Ini
            </span>
            <div className="flex items-baseline gap-2">
              <span
                className={`text-2xl sm:text-3xl font-extrabold font-mono tabular-nums tracking-tight ${
                  budgetProgress.totalRemaining >= 0
                    ? 'text-slate-900'
                    : 'text-rose-600'
                }`}
              >
                {budgetProgress.totalRemaining >= 0
                  ? displayIDR(budgetProgress.totalRemaining)
                  : `- ${displayIDR(Math.abs(budgetProgress.totalRemaining))}`}
              </span>
              <span
                className={`text-xs font-medium ${
                  budgetProgress.totalRemaining >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {budgetProgress.totalRemaining >= 0 ? 'tersisa' : 'defisit'}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Dari total plafon{' '}
              <span className="font-mono font-semibold text-slate-700 tabular-nums">
                {displayIDR(budgetProgress.totalAllocated, true)}
              </span>
            </p>
          </div>

          <div className="md:col-span-7 space-y-2.5 md:border-l md:border-slate-100 md:pl-7">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Terpakai{' '}
                <strong className="font-mono font-semibold text-slate-900 tabular-nums">
                  {displayIDR(budgetProgress.totalSpent, true)}
                </strong>
              </span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  budgetProgress.overallPercentUsed >= 100
                    ? 'text-rose-600'
                    : budgetProgress.overallPercentUsed >= 80
                    ? 'text-amber-600'
                    : 'text-emerald-700'
                }`}
              >
                {budgetProgress.overallPercentUsed.toFixed(1)}%
              </span>
            </div>

            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  budgetProgress.overallPercentUsed >= 100
                    ? 'bg-rose-500'
                    : budgetProgress.overallPercentUsed >= 80
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{
                  width: `${Math.min(budgetProgress.overallPercentUsed, 100)}%`,
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>{budgetProgress.items.length} pos pengeluaran aktif</span>
              {warningCount > 0 ? (
                <span className="text-amber-700 font-medium flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  {warningCount} pos mendekati / lewat plafon
                </span>
              ) : (
                <span className="text-emerald-700 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  Semua pos dalam batas aman
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Filter Segmented Bar */}
      {budgetProgress.items.length > 0 && (
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center p-1 bg-slate-100/90 rounded-lg text-xs font-medium">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                filterMode === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Semua Pos ({budgetProgress.items.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('warning_only')}
              className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer ${
                filterMode === 'warning_only'
                  ? 'bg-white text-rose-700 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <span>Perlu Perhatian</span>
              {warningCount > 0 && (
                <span className="font-mono text-[11px] font-bold text-rose-600 tabular-nums">
                  ({warningCount})
                </span>
              )}
            </button>
          </div>

          <span className="text-[11px] text-slate-400 hidden sm:inline">
            Dihitung otomatis dari mutasi transaksi
          </span>
        </div>
      )}

      {/* Clean Grid of Single-Elevation Category Rows */}
      {budgetProgress.items.length === 0 ? (
        <div className="p-8 text-center bg-slate-50/60 rounded-xl border border-dashed border-slate-200">
          <PieChart className="w-9 h-9 text-slate-300 mx-auto mb-3" />
          <h4 className="text-sm font-semibold text-slate-800">
            Belum ada pos anggaran di bulan {monthLabel}
          </h4>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto mb-4">
            Rencanakan pos anggaran bulanan untuk mengontrol sisa kuota belanja harian.
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab('budget')}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Buat Pos Anggaran</span>
          </button>
        </div>
      ) : displayedItems.length === 0 ? (
        <div className="p-8 text-center bg-slate-50/60 rounded-xl border border-slate-200/70">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
          <h4 className="text-xs font-semibold text-slate-800">
            Tidak ada pos yang mendekati atau melewati plafon
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Semua pengeluaran pos anggaran Anda berjalan disiplin.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedItems.map((item) => {
            const Icon = getCategoryIcon(item.budget.category);
            const remainingPercent =
              item.budget.allocatedAmount > 0
                ? Math.max(0, (item.remainingAmount / item.budget.allocatedAmount) * 100)
                : 0;
            const dailySafeCapacity =
              item.remainingAmount > 0
                ? Math.floor(item.remainingAmount / daysInfo.daysRemaining)
                : 0;

            return (
              <div
                key={item.budget.id}
                className={`rounded-xl border p-4.5 flex flex-col justify-between transition-colors ${
                  item.isOverBudget
                    ? 'border-rose-200 bg-rose-50/20'
                    : item.status === 'warning'
                    ? 'border-amber-200 bg-amber-50/15'
                    : 'border-slate-200/75 bg-white hover:border-slate-300'
                }`}
              >
                <div className="space-y-4">
                  {/* Category Header & Quiet Inline Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          item.isOverBudget
                            ? 'bg-rose-100/80 text-rose-600'
                            : item.status === 'warning'
                            ? 'bg-amber-100/80 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 truncate" title={item.budget.category}>
                          {item.budget.category}
                        </h4>
                        {item.budget.notes && (
                          <p className="text-[11px] text-slate-400 truncate" title={item.budget.notes}>
                            {item.budget.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <span
                      className={`text-[11px] font-semibold shrink-0 flex items-center gap-1 ${
                        item.isOverBudget
                          ? 'text-rose-600'
                          : item.status === 'warning'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.isOverBudget
                            ? 'bg-rose-500'
                            : item.status === 'warning'
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                      />
                      {item.isOverBudget
                        ? 'Over'
                        : item.status === 'warning'
                        ? 'Waspada'
                        : 'Aman'}
                    </span>
                  </div>

                  {/* Direct Remaining Figure (No Nested Grey Box) */}
                  <div>
                    <div className="flex items-baseline justify-between mb-1">
                      <span className="text-[11px] text-slate-400 font-medium">
                        Sisa anggaran
                      </span>
                      <span
                        className={`text-[11px] font-mono font-semibold tabular-nums ${
                          item.remainingAmount >= 0 ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {item.remainingAmount >= 0
                          ? `${remainingPercent.toFixed(0)}% tersisa`
                          : `+${(item.percentUsed - 100).toFixed(0)}% lewat`}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className={`text-xl font-extrabold font-mono tabular-nums tracking-tight ${
                          item.remainingAmount >= 0 ? 'text-slate-900' : 'text-rose-600'
                        }`}
                      >
                        {item.remainingAmount >= 0
                          ? displayIDR(item.remainingAmount)
                          : `- ${displayIDR(Math.abs(item.remainingAmount))}`}
                      </span>
                      {item.remainingAmount > 0 && (
                        <span
                          className="text-[11px] text-slate-400 font-mono tabular-nums hidden sm:inline"
                          title="Kapasitas rata-rata harian yang aman untuk sisa bulan ini"
                        >
                          ~{displayIDR(dailySafeCapacity, true)}/hr
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Slim Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 rounded-full ${
                          item.isOverBudget
                            ? 'bg-rose-500'
                            : item.status === 'warning'
                            ? 'bg-amber-500'
                            : 'bg-teal-500'
                        }`}
                        style={{
                          width: `${Math.min(item.percentUsed, 100)}%`,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Terpakai {item.percentUsed.toFixed(0)}%</span>
                      <span className="font-mono tabular-nums">
                        {displayIDR(item.spentAmount, true)} / {displayIDR(item.budget.allocatedAmount, true)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400">
                    Plafon{' '}
                    <span className="font-mono font-medium text-slate-600 tabular-nums">
                      {displayIDR(item.budget.allocatedAmount, true)}
                    </span>
                  </span>

                  {onAddTransaction && (
                    <button
                      type="button"
                      onClick={() => onAddTransaction(item.budget.category)}
                      className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 px-2 py-1 -mr-2 rounded-md hover:bg-emerald-50 transition-colors cursor-pointer"
                      title={`Catat pengeluaran untuk ${item.budget.category}`}
                    >
                      <Plus className="w-3 h-3" />
                      <span>Catat</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
