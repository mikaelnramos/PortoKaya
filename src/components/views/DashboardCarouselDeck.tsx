import React, { useState } from 'react';
import { Asset, Liability, Transaction, FinancialGoal, MonthlyBudget } from '../../types/wealth';
import {
  calculateAssetTotals,
  calculateLiabilityTotals,
  buildComprehensiveBalanceSheet,
  evaluateFinancialHealth,
} from '../../utils/wealthCalculations';
import { calculateBudgetProgress } from '../../utils/calendarBudgetCalculations';
import { usePrivacy } from '../../utils/PrivacyContext';
import { AssetDonutChart } from '../charts/AssetDonutChart';
import { NetWorthTrendChart } from '../charts/NetWorthTrendChart';
import { CashflowBarChart } from '../charts/CashflowBarChart';
import { FinancialGoalsSection } from './FinancialGoalsSection';
import { AISpendingAnalysisCard } from './AISpendingAnalysisCard';
import {
  TrendingUp,
  Target,
  BarChart3,
  Receipt,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ArrowRight,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  PieChart,
  Layers,
  LayoutGrid,
  Sparkles,
} from 'lucide-react';

interface DashboardCarouselDeckProps {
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
  onNavigateTab: (tab: 'dashboard' | 'assets' | 'liabilities' | 'transactions' | 'balancesheet' | 'goals' | 'calendar' | 'budget' | 'ai-advisor') => void;
  onAddGoalClick: () => void;
  onUpdateGoalClick: (goal: FinancialGoal) => void;
}

interface DeckSlideInfo {
  id: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  icon: React.ElementType;
}

const DECK_SLIDES: DeckSlideInfo[] = [
  {
    id: 'portfolio',
    title: 'Portofolio & Tren Pertumbuhan',
    shortLabel: 'Grafik Portofolio',
    subtitle: 'Tren kekayaan bersih & distribusi aset riil vs finansial',
    icon: TrendingUp,
  },
  {
    id: 'ai_spending',
    title: 'Analisis Pengeluaran AI',
    shortLabel: 'Analisis AI',
    subtitle: 'Ringkasan pola belanja otomatis & rekomendasi penghematan',
    icon: Sparkles,
  },
  {
    id: 'goals',
    title: 'Target Finansial & Progres',
    shortLabel: 'Target & Cicilan',
    subtitle: 'Kalkulasi tabungan darurat & percepatan bebas hutang',
    icon: Target,
  },
  {
    id: 'cashflow_health',
    title: 'Arus Kas & Kesehatan Neraca',
    shortLabel: 'Cashflow & Neraca',
    subtitle: 'Pemasukan vs pengeluaran & diagnostik solvabilitas',
    icon: BarChart3,
  },
  {
    id: 'mutations_shortcuts',
    title: 'Mutasi Terkini & Pintasan Fitur',
    shortLabel: 'Mutasi & Fitur',
    subtitle: '5 transaksi terakhir & akses kalender kas dan anggaran',
    icon: Receipt,
  },
];

export const DashboardCarouselDeck: React.FC<DashboardCarouselDeckProps> = ({
  assets,
  liabilities,
  transactions,
  goals,
  budgets = [],
  historicalSeries,
  onNavigateTab,
  onAddGoalClick,
  onUpdateGoalClick,
}) => {
  const { displayIDR } = usePrivacy();
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isExpandedAll, setIsExpandedAll] = useState(false);

  const assetTotals = calculateAssetTotals(assets);
  const liabilityTotals = calculateLiabilityTotals(liabilities);
  const recentTransactions = transactions.slice(0, 5);

  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const latestTxMonth = transactions[0]?.date?.slice(0, 7) || currentMonthKey;
  const health = React.useMemo(() => {
    const sheet = buildComprehensiveBalanceSheet(assets, liabilities, transactions, latestTxMonth);
    return evaluateFinancialHealth(sheet);
  }, [assets, liabilities, transactions, latestTxMonth]);

  const budgetSummary = React.useMemo(() => {
    return calculateBudgetProgress(budgets, transactions, '2026-03');
  }, [budgets, transactions]);

  const totalSlides = DECK_SLIDES.length;

  const handlePrev = () => {
    setActiveSlideIndex((prev) => (prev > 0 ? prev - 1 : totalSlides - 1));
  };

  const handleNext = () => {
    setActiveSlideIndex((prev) => (prev < totalSlides - 1 ? prev + 1 : 0));
  };

  const currentSlide = DECK_SLIDES[activeSlideIndex];

  return (
    <section className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Unified Header & Tab Strip */}
      <div className="px-5 sm:px-6 pt-5 pb-0 border-b border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-slate-100 rounded-xl text-slate-600 flex items-center justify-center shrink-0">
              <Layers className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">
                  Modul Analisis
                </h3>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {activeSlideIndex + 1} / {totalSlides}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {currentSlide.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsExpandedAll(!isExpandedAll)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                isExpandedAll
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border-slate-200'
              }`}
              title={isExpandedAll ? 'Kembali ke mode tab' : 'Tampilkan semua modul sekaligus'}
            >
              {isExpandedAll ? (
                <>
                  <Layers className="w-3.5 h-3.5" />
                  <span>Mode Tab</span>
                </>
              ) : (
                <>
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Lihat Semua</span>
                </>
              )}
            </button>

            {!isExpandedAll && (
              <div className="flex items-center border border-slate-200 rounded-lg divide-x divide-slate-200">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Modul Sebelumnya"
                  className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-l-lg transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Modul Selanjutnya"
                  className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-r-lg transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Clean Underline Segmented Tabs */}
        {!isExpandedAll && (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar -mx-1 px-1">
            {DECK_SLIDES.map((slide, idx) => {
              const Icon = slide.icon;
              const isActive = activeSlideIndex === idx;

              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveSlideIndex(idx)}
                  className={`relative flex items-center gap-1.5 px-3 py-2.5 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-slate-950 font-bold'
                      : 'text-slate-500 font-medium hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      isActive ? 'text-emerald-600' : 'text-slate-400'
                    }`}
                  />
                  <span>{slide.shortLabel}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2 bottom-0 h-0.5 rounded-t-full bg-emerald-600"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Single-Plane Active Content Body */}
      <div className="p-5 sm:p-6 min-h-[420px]">
        {/* SLIDE 0: Net Worth & Asset Distribution Charts */}
        {(isExpandedAll || activeSlideIndex === 0) && (
          <div className={`space-y-6 ${isExpandedAll ? 'pb-8 border-b border-slate-100' : ''}`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">
                  Analisis Portofolio &amp; Pertumbuhan Net Worth
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Evaluasi tren akumulasi kekayaan historis dan diversifikasi aset
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('assets')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 shrink-0 hover:underline cursor-pointer"
              >
                <span>Detail Portofolio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              <div className="lg:col-span-7">
                <NetWorthTrendChart data={historicalSeries} />
              </div>
              <div className="lg:col-span-5 lg:border-l lg:border-slate-100 lg:pl-8">
                <AssetDonutChart assets={assets} />
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 1: AI Spending Analysis */}
        {(isExpandedAll || activeSlideIndex === 1) && (
          <div className={`space-y-6 ${isExpandedAll ? 'py-8 border-b border-slate-100' : ''}`}>
            <AISpendingAnalysisCard
              transactions={transactions}
              budgets={budgets}
              onNavigateTab={onNavigateTab}
            />
          </div>
        )}

        {/* SLIDE 2: Financial Goals & Debt Payoff Progress */}
        {(isExpandedAll || activeSlideIndex === 2) && (
          <div className={`space-y-6 ${isExpandedAll ? 'py-8 border-b border-slate-100' : ''}`}>
            <FinancialGoalsSection
              goals={goals}
              assets={assets}
              liabilities={liabilities}
              onAddGoalClick={onAddGoalClick}
              onUpdateGoalClick={onUpdateGoalClick}
              onNavigateToGoalsView={() => onNavigateTab('goals')}
            />
          </div>
        )}

        {/* SLIDE 3: Cashflow & Financial Health Diagnostics */}
        {(isExpandedAll || activeSlideIndex === 3) && (
          <div className={`space-y-6 ${isExpandedAll ? 'py-8 border-b border-slate-100' : ''}`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">
                  Arus Kas &amp; Diagnostik Rasio Neraca
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Komparasi pemasukan vs pengeluaran dan indikator solvabilitas
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('balancesheet')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 shrink-0 hover:underline cursor-pointer"
              >
                <span>Buka Neraca</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              <div className="lg:col-span-7">
                <CashflowBarChart transactions={transactions} />
              </div>

              {/* Clean Hairline Health Metrics List */}
              <div className="lg:col-span-5 lg:border-l lg:border-slate-100 lg:pl-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4.5 h-4.5 text-emerald-600" />
                      <h4 className="text-sm font-bold text-slate-900 tracking-tight">
                        Kesehatan Neraca
                      </h4>
                    </div>
                    <span className="font-bold text-emerald-700 text-xs font-mono tabular-nums">
                      Skor {health.score}/100
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 text-xs">
                    <div className="py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <span className="font-semibold text-slate-800 block">
                          Rasio Hutang / Aset
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Proporsi liabilitas terhadap portofolio
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono font-bold text-emerald-600 text-sm tabular-nums">
                          {(
                            (liabilityTotals.totalLiabilities /
                              (assetTotals.totalAssets || 1)) *
                            100
                          ).toFixed(1)}%
                        </span>
                        <span className="text-[11px] text-slate-400 block">
                          Aman &lt;35%
                        </span>
                      </div>
                    </div>

                    <div className="py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <span className="font-semibold text-slate-800 block">
                          Aset Riil vs Finansial
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Diversifikasi properti &amp; pasar modal
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono font-bold text-slate-900 text-sm tabular-nums">
                          {(
                            (assetTotals.totalRealAssets /
                              (assetTotals.totalAssets || 1)) *
                            100
                          ).toFixed(0)}% Properti
                        </span>
                        <span className="text-[11px] text-slate-400 block font-mono tabular-nums">
                          {(
                            (assetTotals.totalFinancialAssets /
                              (assetTotals.totalAssets || 1)) *
                            100
                          ).toFixed(0)}% Finansial
                        </span>
                      </div>
                    </div>

                    <div className="py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <span className="font-semibold text-slate-800 block">
                          Dana Darurat Siaga
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Kas likuid di tabungan &amp; deposito
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono font-bold text-slate-900 text-sm tabular-nums">
                          {displayIDR(assetTotals.cashAndEquivalents, true)}
                        </span>
                        <span className="text-[11px] text-emerald-700 block">
                          Likuid 24/7
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Status: {health.status}</span>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('balancesheet')}
                    className="font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    Lembar Neraca →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 4: Recent Transactions & Feature Launchers */}
        {(isExpandedAll || activeSlideIndex === 4) && (
          <div className={`space-y-6 ${isExpandedAll ? 'pt-8' : ''}`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => onNavigateTab('calendar')}
                className="text-left p-4 rounded-xl border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/30 transition-colors flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="p-2.5 bg-emerald-50 text-emerald-700 border border-emerald-200/60 rounded-xl">
                    <Calendar className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      Kalender Kas Bersih Harian
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pantau surplus, defisit, dan rekor Hari Bebas Belanja
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('budget')}
                className="text-left p-4 rounded-xl border border-slate-200/80 hover:border-teal-300 hover:bg-teal-50/30 transition-colors flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="p-2.5 bg-teal-50 text-teal-700 border border-teal-200/60 rounded-xl">
                    <PieChart className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      Rencana Anggaran Bulanan
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {budgets.length > 0 ? (
                        <span>
                          Sisa:{' '}
                          <strong className="font-mono text-teal-700 font-semibold tabular-nums">
                            {displayIDR(budgetSummary.totalRemaining, true)}
                          </strong>{' '}
                          · {budgetSummary.items.length} pos aktif
                        </span>
                      ) : (
                        'Kendalikan pos belanja per kategori dengan batas aman 80%'
                      )}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            </div>

            {/* Clean Hairline Recent Transactions List */}
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    Aktivitas Mutasi Terkini
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    5 mutasi terbaru di rekening &amp; buku kas
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('transactions')}
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <span>Buku Mutasi ({transactions.length})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="divide-y divide-slate-100 text-xs">
                {recentTransactions.map((t) => (
                  <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-lg bg-slate-50 text-slate-600 shrink-0">
                        {t.type === 'income' ? (
                          <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4 text-rose-500" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-900 block truncate">
                          {t.description}
                        </span>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                          <span className="font-mono">{t.date}</span>
                          <span>·</span>
                          <span className="truncate">{t.category}</span>
                          {t.sourceAccount && (
                            <>
                              <span className="hidden sm:inline">·</span>
                              <span className="font-mono hidden sm:inline">{t.sourceAccount}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`font-mono font-bold text-xs sm:text-sm tabular-nums ${
                          t.type === 'income' ? 'text-emerald-600' : 'text-slate-900'
                        }`}
                      >
                        {t.type === 'income' ? '+' : '-'} {displayIDR(t.amount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
