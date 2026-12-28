import React, { useState } from 'react';
import { FinancialGoal, Asset, Liability } from '../../types/wealth';
import { calculateGoalProgress, getGoalCategoryLabel } from '../../utils/goalCalculations';
import { formatIDR } from '../../utils/wealthCalculations';
import { getGoalCoverImage } from '../../utils/wealthImages';
import { EditorialImage } from '../ui/EditorialImage';
import {
  Target,
  Plus,
  TrendingUp,
  CreditCard,
  PiggyBank,
  CheckCircle2,
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface FinancialGoalsSectionProps {
  goals: FinancialGoal[];
  assets: Asset[];
  liabilities: Liability[];
  onAddGoalClick: () => void;
  onUpdateGoalClick: (goal: FinancialGoal) => void;
  onNavigateToGoalsView?: () => void;
}

export const FinancialGoalsSection: React.FC<FinancialGoalsSectionProps> = ({
  goals,
  assets,
  liabilities,
  onAddGoalClick,
  onUpdateGoalClick,
  onNavigateToGoalsView,
}) => {
  const [filter, setFilter] = useState<'all' | 'savings' | 'debt_payoff'>('all');

  const filteredGoals = goals.filter((g) => {
    if (filter === 'all') return true;
    if (filter === 'savings') return g.category === 'savings' || g.category === 'investment' || g.category === 'property';
    if (filter === 'debt_payoff') return g.category === 'debt_payoff';
    return true;
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Target Keuangan & Pelunasan Hutang
              </h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono">
                {goals.length} Target
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Visualisasi progres tabungan masa depan dan akselerasi bebas hutang
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {onNavigateToGoalsView && (
            <button
              type="button"
              onClick={onNavigateToGoalsView}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              Kelola Target
            </button>
          )}

          <button
            type="button"
            onClick={onAddGoalClick}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Target</span>
          </button>
        </div>
      </div>

      {/* Segmented Filter */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs font-medium w-fit mb-5">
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
          Tabungan & Investasi ({goals.filter((g) => g.category !== 'debt_payoff').length})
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

      {/* Goals Grid / Progress Bars */}
      {filteredGoals.length === 0 ? (
        <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
          <Target className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs font-semibold text-slate-700">Belum ada target pada kategori ini</p>
          <button
            type="button"
            onClick={onAddGoalClick}
            className="mt-3 text-xs text-emerald-600 font-semibold hover:underline"
          >
            + Buat target keuangan baru sekarang
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredGoals.map((goal) => {
            const progress = calculateGoalProgress(goal, assets, liabilities);
            const isDebt = goal.category === 'debt_payoff';

            return (
              <div
                key={goal.id}
                className="p-4 sm:p-5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 hover:border-slate-300 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200/80 bg-slate-900">
                        <EditorialImage
                          src={getGoalCoverImage(goal.category).src}
                          alt={getGoalCoverImage(goal.category).alt}
                          fallbackClass={getGoalCoverImage(goal.category).fallbackClass}
                          fallbackContent={
                            isDebt ? (
                              <CreditCard className="w-4 h-4 text-emerald-300" />
                            ) : (
                              <PiggyBank className="w-4 h-4 text-emerald-300" />
                            )
                          }
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[11px] font-medium text-slate-500 block">
                          {getGoalCategoryLabel(goal.category)}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 leading-tight truncate">
                          {goal.title}
                        </h4>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`text-base font-extrabold font-mono tabular-nums ${
                          progress.isAchieved
                            ? 'text-emerald-600'
                            : isDebt
                            ? 'text-rose-600'
                            : 'text-slate-900'
                        }`}
                      >
                        {progress.progressPercent.toFixed(1)}%
                      </span>
                      {progress.isAchieved && (
                        <span className="flex items-center justify-end gap-1 text-[10px] text-emerald-700 font-bold">
                          <CheckCircle2 className="w-3 h-3" /> Tercapai
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Visual Progress Bar */}
                  <div className="mt-3">
                    <div className="w-full bg-slate-200/80 rounded-full h-3 overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-700 shadow-xs ${
                          progress.isAchieved
                            ? 'bg-emerald-500'
                            : isDebt
                            ? 'bg-gradient-to-r from-rose-500 to-amber-500'
                            : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, progress.progressPercent))}%` }}
                      />
                    </div>
                  </div>

                  {/* Nominal Status: Current vs Target */}
                  <div className="flex items-baseline justify-between mt-2.5 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-slate-400 font-sans block">
                        {isDebt ? 'Pokok Terbayar' : 'Dana Terkumpul'}
                      </span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {formatIDR(progress.effectiveCurrentAmount)}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 font-sans block">Target Nominal</span>
                      <span className="font-bold text-slate-600 tabular-nums">
                        {formatIDR(progress.targetAmount)}
                      </span>
                    </div>
                  </div>

                  {/* Extra context: Remaining & Deadline */}
                  <div className="mt-3 pt-3 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {progress.monthsRemaining > 0
                          ? `${progress.monthsRemaining} bulan lagi`
                          : progress.isAchieved
                          ? 'Selesai'
                          : 'Tenggat Waktu Lewat'}
                      </span>
                      <span>·</span>
                      <span>Tenggat: {goal.deadlineDate}</span>
                    </div>

                    {!progress.isAchieved && progress.requiredMonthlySavings > 0 && (
                      <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                        Saran: ~{formatIDR(progress.requiredMonthlySavings, true)}/bln
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="mt-3 pt-2.5 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 truncate max-w-[200px]">
                    {goal.linkedAssetId
                      ? '🔗 Terhubung otomatis ke rekening aset'
                      : goal.linkedLiabilityId
                      ? '🔗 Terhubung otomatis ke saldo pinjaman'
                      : 'Input manual'}
                  </span>

                  <button
                    type="button"
                    onClick={() => onUpdateGoalClick(goal)}
                    className="px-3 py-1 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold rounded-lg border border-slate-200 shadow-2xs transition-colors flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-emerald-600" />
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
