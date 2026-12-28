import React, { useMemo } from 'react';
import { Asset, Liability, Transaction, FinancialGoal, MonthlyBudget } from '../../types/wealth';
import {
  calculateAssetTotals,
  calculateLiabilityTotals,
  formatIDR,
} from '../../utils/wealthCalculations';
import {
  aggregateExpensesByDimension,
  getLatestExpenseMonth,
} from '../../utils/expenseAnalytics';
import { DailyEngagementWidget } from './DailyEngagementWidget';
import { OverviewBudgetRemainingSection } from './OverviewBudgetRemainingSection';
import { DashboardCarouselDeck } from './DashboardCarouselDeck';
import { NetWorthLevelWidget } from './NetWorthLevelWidget';
import { usePrivacy } from '../../utils/PrivacyContext';
import { WEALTH_IMAGES } from '../../utils/wealthImages';
import {
  Plus,
  Building,
  FileSpreadsheet,
  ShoppingCart,
  ArrowRight,
  Clock,
} from 'lucide-react';

interface DashboardOverviewViewProps {
  assets: Asset[];
  liabilities: Liability[];
  transactions: Transaction[];
  goals: FinancialGoal[];
  budgets?: MonthlyBudget[];
  historicalSeries: Array<{
    monthKey: string;
    label: string;
    totalAssets: number;
    totalLiabilities: number;
    netWorth: number;
  }>;
  onNavigateTab: (tab: 'dashboard' | 'expenses' | 'assets' | 'liabilities' | 'transactions' | 'balancesheet' | 'goals' | 'calendar' | 'budget' | 'ai-advisor') => void;
  onAddTransactionClick: () => void;
  onAddAssetClick: () => void;
  onAddGoalClick: () => void;
  onUpdateGoalClick: (goal: FinancialGoal) => void;
  onQuickLog?: (category: string, description: string, amount: number) => void;
  onAddTransactionWithCategory?: (category?: string) => void;
}

export const DashboardOverviewView: React.FC<DashboardOverviewViewProps> = ({
  assets,
  liabilities,
  transactions,
  goals,
  budgets = [],
  historicalSeries,
  onNavigateTab,
  onAddTransactionClick,
  onAddAssetClick,
  onAddGoalClick,
  onUpdateGoalClick,
  onQuickLog,
  onAddTransactionWithCategory,
}) => {
  const { displayIDR, isPrivacyMode } = usePrivacy();
  const assetTotals = calculateAssetTotals(assets);
  const liabilityTotals = calculateLiabilityTotals(liabilities);
  const currentNetWorth = assetTotals.totalAssets - liabilityTotals.totalLiabilities;

  // Calculate monthly change compared to last month in historicalSeries
  const prevPoint = historicalSeries[historicalSeries.length - 2];
  const netWorthDelta = prevPoint ? currentNetWorth - prevPoint.netWorth : 0;
  const netWorthGrowthPercent =
    prevPoint && prevPoint.netWorth > 0
      ? (netWorthDelta / prevPoint.netWorth) * 100
      : 0;

  // Latest month expense breakdown for the Bento Expense Summary tile
  const latestExpenseMonth = useMemo(() => getLatestExpenseMonth(transactions), [transactions]);
  const expenseSummary = useMemo(
    () => aggregateExpensesByDimension(transactions, latestExpenseMonth, 'category', 4),
    [transactions, latestExpenseMonth]
  );

  // Recent 3 transactions for the quick feed inside the Bento tile
  const recentTransactions = transactions.slice(0, 3);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
      {/* Row 1 Left (8 cols): Singular Focal Anchor Obsidian-Emerald Net Worth Hero */}
      <section className="lg:col-span-8 relative overflow-hidden bg-[#0c1d18] text-white rounded-3xl p-6 sm:p-8 shadow-sm border border-emerald-950/60 flex flex-col justify-between">
        {/* Curated architectural marble & brass photography with measured contrast scrim */}
        <img
          src={WEALTH_IMAGES.heroBackdrop}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-55 pointer-events-none select-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#071511]/95 via-[#0c1d18]/84 to-[#0c1d18]/50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_85%_15%,rgba(16,185,129,0.16),transparent_48%)]"
        />

        <div className="relative z-10 flex flex-col h-full justify-between gap-6">
          <div className="space-y-4 min-w-0">
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mb-2">
                <span className="text-[11px] uppercase tracking-[0.12em] font-semibold text-emerald-300/90">
                  Total Kekayaan Bersih
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span
                  className={`text-xs font-mono font-medium tabular-nums ${
                    netWorthGrowthPercent >= 0 ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {netWorthGrowthPercent >= 0 ? '+' : ''}
                  {netWorthGrowthPercent.toFixed(1)}% bulan ini
                </span>
              </div>

              <h1 className="text-[28px] sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.08] text-white flex items-baseline">
                <span className="text-emerald-400/90 font-sans mr-2 sm:mr-2.5 text-lg sm:text-2xl font-semibold tracking-normal">
                  Rp
                </span>
                <span className="font-mono tabular-nums">
                  {isPrivacyMode ? '••••••••' : formatIDR(currentNetWorth).replace(/^Rp\s*/, '')}
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-300/80 mt-2.5 max-w-xl leading-relaxed">
                Konsolidasi dari {assets.length} aset finansial &amp; properti riil dikurangi {liabilities.length} kewajiban pinjaman aktif.
              </p>
            </div>

            {/* Clean Hairline KPI Row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-3 pt-4 border-t border-white/10">
              <div>
                <span className="text-slate-400 block text-[11px] mb-0.5">Total Aset</span>
                <span className="text-base sm:text-lg font-semibold font-mono text-white tabular-nums">
                  {displayIDR(assetTotals.totalAssets, true)}
                </span>
              </div>
              <div className="border-l border-white/10 pl-5">
                <span className="text-slate-400 block text-[11px] mb-0.5">Total Liabilitas</span>
                <span className="text-base sm:text-lg font-semibold font-mono text-rose-300 tabular-nums">
                  {displayIDR(liabilityTotals.totalLiabilities, true)}
                </span>
              </div>
              <div className="col-span-2 sm:col-span-1 pt-2.5 border-t border-white/10 sm:pt-0 sm:border-t-0 sm:border-l sm:border-white/10 sm:pl-5">
                <span className="text-slate-400 block text-[11px] mb-0.5">Hasil Pasif Bulanan</span>
                <span className="text-base sm:text-lg font-semibold font-mono text-emerald-300 tabular-nums">
                  +{displayIDR(assetTotals.totalPassiveMonthlyYield, true)}
                </span>
              </div>
            </div>
          </div>

          {/* Primary & Quiet Secondary Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onAddTransactionClick}
              className="px-4 py-2.5 bg-[#f6be37] hover:bg-[#f0b423] active:bg-[#e5a817] text-slate-950 text-xs font-bold rounded-full transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Catat Transaksi</span>
            </button>
            <button
              type="button"
              onClick={onAddAssetClick}
              className="px-4 py-2.5 bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-medium rounded-full border border-white/12 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Building className="w-3.5 h-3.5 text-slate-300" />
              <span>Daftarkan Aset</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('balancesheet')}
              className="px-3.5 py-2 text-emerald-300/90 hover:text-emerald-200 text-xs font-medium rounded-full transition-colors flex items-center justify-center gap-1.5 cursor-pointer sm:ml-auto"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Neraca Pribadi →</span>
            </button>
          </div>
        </div>
      </section>

      {/* Row 1 Right (4 cols): Stacked Bento Pair (Level + Health & Weekly Streak) */}
      <div className="lg:col-span-4">
        <NetWorthLevelWidget
          assets={assets}
          liabilities={liabilities}
          transactions={transactions}
          netWorth={currentNetWorth}
          onOpenBalanceSheet={() => onNavigateTab('balancesheet')}
          layout="bento"
        />
      </div>

      {/* Row 2 Left (7 cols): Daily Quick Log Bento Tile */}
      {onQuickLog && (
        <div className="lg:col-span-7">
          <DailyEngagementWidget
            transactions={transactions}
            onQuickLog={onQuickLog}
            onOpenFullLogModal={onAddTransactionClick}
            compact
          />
        </div>
      )}

      {/* Row 2 Right (5 cols): Ringkasan Pengeluaran Bulan Ini Bento Tile */}
      <section
        className={`${
          onQuickLog ? 'lg:col-span-5' : 'lg:col-span-12'
        } bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 sm:p-6 flex flex-col justify-between gap-4`}
      >
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <ShoppingCart className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 truncate">
                  Pengeluaran {expenseSummary.monthLabel}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {expenseSummary.transactionCount} transaksi keluar tercatat
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('expenses')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span>Detail</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-slate-100">
            <span className="text-2xl sm:text-[26px] font-extrabold font-sans tracking-tight text-slate-900 tabular-nums">
              {isPrivacyMode
                ? 'Rp •••••••'
                : displayIDR(expenseSummary.totalAmount).replace(/^Rp\s*/, 'Rp')}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              total bulan ini
            </span>
          </div>

          {/* Top Expense Category Bars */}
          {expenseSummary.items.length > 0 ? (
            <div className="space-y-2.5">
              {expenseSummary.items.slice(0, 3).map((item) => (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 min-w-0 text-slate-700 font-medium">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="font-sans font-bold text-slate-900 tabular-nums shrink-0">
                      {Math.round(item.percentage)}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(4, Math.min(100, item.percentage))}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-3">
              Belum ada transaksi pengeluaran tercatat di bulan ini.
            </p>
          )}

          {/* Recent 3 Transactions Compact Feed */}
          {recentTransactions.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-500 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Mutasi Terakhir
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateTab('transactions')}
                  className="text-slate-400 hover:text-blue-600 font-medium cursor-pointer"
                >
                  Semua →
                </button>
              </div>
              <div className="space-y-1.5">
                {recentTransactions.map((tx) => {
                  const isIncome = tx.type === 'income' || tx.type === 'asset_sell';
                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-2 text-xs py-1"
                    >
                      <span className="text-slate-700 font-medium truncate">
                        {tx.description}
                      </span>
                      <span
                        className={`font-sans font-bold tabular-nums shrink-0 ${
                          isIncome ? 'text-emerald-600' : 'text-rose-500'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {isPrivacyMode ? 'Rp •••' : displayIDR(tx.amount, true)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('expenses')}
          className="w-full py-2.5 px-4 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>Buka Analitik Pengeluaran</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* Row 3 (12 cols): Sisa Anggaran Pos Pengeluaran Bento Span */}
      <div className="lg:col-span-12">
        <OverviewBudgetRemainingSection
          budgets={budgets}
          transactions={transactions}
          onNavigateTab={onNavigateTab}
          onAddTransaction={onAddTransactionWithCategory || onAddTransactionClick}
        />
      </div>

      {/* Row 4 (12 cols): Interactive Stacked Carousel Deck */}
      <div className="lg:col-span-12">
        <DashboardCarouselDeck
          assets={assets}
          liabilities={liabilities}
          transactions={transactions}
          goals={goals}
          budgets={budgets}
          historicalSeries={historicalSeries}
          onNavigateTab={onNavigateTab}
          onAddGoalClick={onAddGoalClick}
          onUpdateGoalClick={onUpdateGoalClick}
        />
      </div>
    </div>
  );
};
