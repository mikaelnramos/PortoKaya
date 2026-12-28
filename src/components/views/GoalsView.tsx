import React, { useState } from 'react';
import { FinancialGoal, Asset, Liability } from '../../types/wealth';
import { calculateGoalProgress, getGoalCategoryLabel } from '../../utils/goalCalculations';
import { formatIDR } from '../../utils/wealthCalculations';
import { getGoalCoverImage } from '../../utils/wealthImages';
import { EditorialImage } from '../ui/EditorialImage';
import {
  Target,
  Plus,
  Trash2,
  Calendar,
  Clock,
  Sparkles,
  PiggyBank,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';

interface GoalsViewProps {
  goals: FinancialGoal[];
  assets: Asset[];
  liabilities: Liability[];
  onAddGoalClick: () => void;
  onUpdateGoalClick: (goal: FinancialGoal) => void;
  onDeleteGoal: (goalId: string) => void;
}

export const GoalsView: React.FC<GoalsViewProps> = ({
  goals,
  assets,
  liabilities,
  onAddGoalClick,
  onUpdateGoalClick,
  onDeleteGoal,
}) => {
  const [filter, setFilter] = useState<'all' | 'savings' | 'debt_payoff'>('all');

  const filteredGoals = goals.filter((g) => {
    if (filter === 'all') return true;
    if (filter === 'savings') return g.category !== 'debt_payoff';
    if (filter === 'debt_payoff') return g.category === 'debt_payoff';
    return true;
  });

  // Calculate overall statistics
  const totalTargetAmount = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalCurrentAmount = goals.reduce((s, g) => {
    const res = calculateGoalProgress(g, assets, liabilities);
    return s + res.effectiveCurrentAmount;
  }, 0);
  const overallProgress =
    totalTargetAmount > 0 ? (totalCurrentAmount / totalTargetAmount) * 100 : 0;
  const achievedGoalsCount = goals.filter(
    (g) => calculateGoalProgress(g, assets, liabilities).isAchieved
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Target Keuangan & Pelunasan Hutang
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Rencanakan target tabungan dana darurat, investasi hari tua, dan percepatan pelunasan KPR/pinjaman
          </p>
        </div>

        <button
          type="button"
          onClick={onAddGoalClick}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Tambah Target Baru
        </button>
      </div>

      {/* Unified Hairline KPI Strip */}
      <div className="bg-white rounded-2xl border border-slate-200/75 p-5 grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div>
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Total Akumulasi Target</span>
          <span className="text-xl font-extrabold text-slate-900 font-mono tabular-nums block mt-1">
            {formatIDR(totalTargetAmount)}
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            {goals.length} target finansial aktif
          </span>
        </div>

        <div className="sm:border-l sm:border-slate-100 sm:pl-6">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Terkumpul / Pokok Terbayar</span>
          <span className="text-xl font-extrabold text-emerald-600 font-mono tabular-nums block mt-1">
            {formatIDR(totalCurrentAmount)}
          </span>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, overallProgress)}%` }}
            />
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Rata-rata progres portofolio target: {overallProgress.toFixed(1)}%
          </span>
        </div>

        <div className="sm:border-l sm:border-slate-100 sm:pl-6">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Target Tercapai</span>
          <span className="text-xl font-extrabold text-slate-900 font-mono tabular-nums block mt-1">
            {achievedGoalsCount} dari {goals.length}
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            {achievedGoalsCount === goals.length
              ? 'Seluruh target telah selesai'
              : `${goals.length - achievedGoalsCount} target masih berlangsung`}
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs font-medium w-fit">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded-md transition-all ${
            filter === 'all'
              ? 'bg-white text-slate-900 shadow-xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Semua Target ({goals.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('savings')}
          className={`px-3 py-1.5 rounded-md transition-all ${
            filter === 'savings'
              ? 'bg-white text-slate-900 shadow-xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Target Tabungan ({goals.filter((g) => g.category !== 'debt_payoff').length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('debt_payoff')}
          className={`px-3 py-1.5 rounded-md transition-all ${
            filter === 'debt_payoff'
              ? 'bg-white text-slate-900 shadow-xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Pelunasan Hutang ({goals.filter((g) => g.category === 'debt_payoff').length})
        </button>
      </div>

      {/* Target Cards */}
      {filteredGoals.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200 shadow-xs">
          <Target className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h4 className="text-sm font-semibold text-slate-800">Belum ada target finansial</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Mulai rencanakan tujuan keuangan Anda seperti tabungan dana darurat, DP properti, atau target pelunasan hutang.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredGoals.map((goal) => {
            const progress = calculateGoalProgress(goal, assets, liabilities);
            const isDebt = goal.category === 'debt_payoff';
            const cover = getGoalCoverImage(goal.category);

            return (
              <div
                key={goal.id}
                className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs flex flex-col justify-between"
              >
              <div>
                {/* Editorial Goal Cover Banner */}
                <div className="relative h-36 w-full overflow-hidden bg-slate-900">
                  <EditorialImage
                    src={cover.src}
                    alt={cover.alt}
                    fallbackClass={cover.fallbackClass}
                    fallbackContent={
                      isDebt ? (
                        <CreditCard className="w-8 h-8 text-emerald-300/60" />
                      ) : (
                        <PiggyBank className="w-8 h-8 text-emerald-300/60" />
                      )
                    }
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-slate-950/15"
                  />
                  <div className="absolute top-3 right-3">
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(goal.id)}
                      title="Hapus Target"
                      aria-label={`Hapus target ${goal.title}`}
                      className="p-1.5 text-white/85 hover:text-rose-300 rounded-lg bg-slate-950/40 hover:bg-slate-950/65 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="absolute inset-x-4 bottom-3 text-white">
                    <span className="text-[11px] font-medium text-emerald-300/95 block">
                      {getGoalCategoryLabel(goal.category)}
                    </span>
                    <h3 className="text-base font-bold leading-snug line-clamp-1 mt-0.5">
                      {goal.title}
                    </h3>
                  </div>
                </div>

                <div className="p-5 pb-0">

                {goal.notes && (
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {goal.notes}
                  </p>
                )}

                {/* Visual Progress Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                    <span className="text-slate-500 font-sans font-medium">Progres Pencapaian</span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {progress.progressPercent.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full transition-all duration-700 shadow-xs ${
                        progress.isAchieved
                          ? 'bg-emerald-500'
                          : isDebt
                          ? 'bg-gradient-to-r from-rose-500 to-amber-500'
                          : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                      }`}
                      style={{ width: `${Math.min(100, progress.progressPercent)}%` }}
                    />
                  </div>
                </div>

                {/* Amounts Breakdown */}
                <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-slate-100 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">
                      {isDebt ? 'Pokok Terbayar' : 'Saldo Terkumpul'}
                    </span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {formatIDR(progress.effectiveCurrentAmount)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Target Nominal</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {formatIDR(progress.targetAmount)}
                    </span>
                  </div>
                </div>

                {/* Remaining & Monthly Requirement */}
                <div className="mt-3 p-3 bg-slate-50 rounded-lg text-xs space-y-1">
                  <div className="flex justify-between text-slate-600">
                    <span>Sisa Kebutuhan:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {progress.isAchieved ? 'Tuntas' : formatIDR(progress.remainingAmount)}
                    </span>
                  </div>
                  {!progress.isAchieved && progress.requiredMonthlySavings > 0 && (
                    <div className="flex justify-between text-emerald-800 font-medium">
                      <span>Rekomendasi Setoran / Bln:</span>
                      <span className="font-mono font-bold">
                        ~{formatIDR(progress.requiredMonthlySavings, true)}/bulan
                      </span>
                    </div>
                  )}
                </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="mx-5 mb-5 mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {progress.monthsRemaining > 0
                      ? `${progress.monthsRemaining} bulan lagi`
                      : 'Tenggat Berlalu'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onUpdateGoalClick(goal)}
                  className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-2xs transition-colors flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Update Progres</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
};
