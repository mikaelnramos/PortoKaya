import React, { useState, useEffect } from 'react';
import { Transaction, MonthlyBudget, AISpendingAnalysis } from '../../types/wealth';
import { formatIDR } from '../../utils/wealthCalculations';
import {
  prepareSpendingPayload,
  requestAISpendingAnalysis,
} from '../../utils/aiSpendingService';
import {
  Sparkles,
  RefreshCw,
  TrendingDown,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  Zap,
  Info,
} from 'lucide-react';

interface AISpendingAnalysisCardProps {
  transactions: Transaction[];
  budgets?: MonthlyBudget[];
  onNavigateTab?: (tab: 'dashboard' | 'assets' | 'liabilities' | 'transactions' | 'balancesheet' | 'goals' | 'calendar' | 'budget' | 'ai-advisor') => void;
  className?: string;
}

export const AISpendingAnalysisCard: React.FC<AISpendingAnalysisCardProps> = ({
  transactions,
  budgets = [],
  onNavigateTab,
  className = '',
}) => {
  const [analysis, setAnalysis] = useState<AISpendingAnalysis | null>(() => {
    try {
      const saved = localStorage.getItem('portokaya_ai_spending_analysis');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [apiNotice, setApiNotice] = useState<string | null>(null);

  // Auto-generate heuristic analysis on first visit if none exists
  useEffect(() => {
    if (!analysis && transactions.length > 0) {
      handleRunAnalysis();
    }
  }, []);

  const handleRunAnalysis = async () => {
    setIsLoading(true);
    setApiNotice(null);

    const payload = prepareSpendingPayload(transactions, budgets, 'Bulan Berjalan');
    const result = await requestAISpendingAnalysis(payload);

    if (result.success && result.analysis) {
      setAnalysis(result.analysis);
      try {
        localStorage.setItem('portokaya_ai_spending_analysis', JSON.stringify(result.analysis));
      } catch (e) {
        console.error(e);
      }
    } else if (result.error) {
      setApiNotice(result.error);
    }

    setIsLoading(false);
  };

  const getRatingBadgeStyle = (rating: string) => {
    if (rating.toLowerCase().includes('sangat') || rating.toLowerCase().includes('sehat')) {
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }
    if (rating.toLowerCase().includes('waspada') || rating.toLowerCase().includes('cukup')) {
      return 'bg-amber-100 text-amber-800 border-amber-200';
    }
    return 'bg-rose-100 text-rose-800 border-rose-200';
  };

  const getUrgencyBadge = (urgency: string) => {
    if (urgency.toLowerCase().includes('tinggi')) {
      return 'bg-rose-100 text-rose-700 font-bold';
    }
    if (urgency.toLowerCase().includes('sedang')) {
      return 'bg-amber-100 text-amber-700 font-semibold';
    }
    return 'bg-slate-100 text-slate-700';
  };

  const getEffortBadge = (effort: string) => {
    if (effort.toLowerCase().includes('mudah')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (effort.toLowerCase().includes('menengah')) {
      return 'bg-blue-50 text-blue-700 border-blue-200';
    }
    return 'bg-purple-50 text-purple-700 border-purple-200';
  };

  return (
    <div className={`space-y-5 ${className}`}>
      {/* Header bar with trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-xs shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Analisis Pengeluaran AI
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                AI Smart Insights
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Ringkasan otomatis pola belanja bulanan, deteksi pos boros, dan rekomendasi penghematan cerdas
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('ai-advisor')}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>AI Advisor & Saran Aset Lucu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleRunAnalysis}
            disabled={isLoading}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-semibold rounded-xl transition-all shadow-xs flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Menganalisis Transaksi...' : 'Perbarui Analisis'}</span>
          </button>
        </div>
      </div>

      {/* Optional Notice if API call fails */}
      {apiNotice && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200/80 text-xs text-rose-900 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Gagal Memuat Analisis AI: </span>
              <span>{apiNotice}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRunAnalysis}
            disabled={isLoading}
            className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold shrink-0 cursor-pointer disabled:opacity-60"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Loading state skeleton */}
      {isLoading && (
        <div className="p-8 text-center bg-slate-50/70 rounded-2xl border border-slate-200 animate-pulse space-y-3">
          <Sparkles className="w-8 h-8 text-emerald-600 mx-auto animate-bounce" />
          <h4 className="font-bold text-slate-800 text-sm">Menghubungkan ke Gemini AI Engine...</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Menganalisis riwayat mutasi bulanan, rasio tabungan, dan mendeteksi potensi bocor halus di pos belanja Anda...
          </p>
        </div>
      )}

      {/* Main Analysis Results */}
      {!isLoading && analysis && (
        <div className="space-y-5">
          {/* Executive Summary & Potential Savings Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Executive Summary Card */}
            <div className="lg:col-span-8 p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white shadow-xs relative overflow-hidden">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-emerald-400" />
                  Ringkasan Eksekutif Pola Pengeluaran
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getRatingBadgeStyle(
                    analysis.healthRating
                  )}`}
                >
                  {analysis.healthRating}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-normal">
                "{analysis.executiveSummary}"
              </p>

              {analysis.generatedAt && (
                <div className="mt-4 pt-3 border-t border-slate-700/60 text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Waktu Analisis: {new Date(analysis.generatedAt).toLocaleString('id-ID')}</span>
                  <span>PortoKaya Financial Intelligence</span>
                </div>
              )}
            </div>

            {/* Total Monthly Savings Potential */}
            <div className="lg:col-span-4 p-5 rounded-2xl bg-emerald-50/90 border border-emerald-200/80 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-emerald-800 text-xs font-semibold mb-1">
                  <TrendingDown className="w-4 h-4 text-emerald-600" />
                  <span>Potensi Penghematan Bulanan</span>
                </div>
                <h4 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tracking-tight mt-1">
                  {formatIDR(analysis.potentialMonthlySavingsTotal, true)}
                  <span className="text-xs text-slate-500 font-sans font-normal ml-1">/bulan</span>
                </h4>
                <p className="text-[11px] text-slate-600 mt-2 leading-snug">
                  Jika 3 rekomendasi penghematan taktis di bawah ini diterapkan secara konsisten.
                </p>
              </div>

              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('budget')}
                  className="mt-4 w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
                >
                  <span>Atur Amplop Anggaran</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* 2 Columns: Pola Belanja & Pos Perlu Perhatian */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Spending Patterns */}
            <div className="bg-slate-50/80 rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <Lightbulb className="w-4 h-4 text-amber-600" />
                <h4 className="text-xs sm:text-sm font-bold text-slate-800">
                  Temuan Pola Perilaku Belanja
                </h4>
              </div>

              <div className="space-y-2.5">
                {analysis.spendingPatterns.map((pattern, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-xl border border-slate-200/70 shadow-2xs text-xs space-y-1">
                    <span className="font-bold text-slate-900 block">{pattern.title}</span>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      {pattern.observation}
                    </p>
                    <div className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md mt-1 font-medium">
                      💡 Implikasi: {pattern.impact}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Flagged Categories (Pos Bocor Halus / Boros) */}
            <div className="bg-slate-50/80 rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <h4 className="text-xs sm:text-sm font-bold text-slate-800">
                    Pos yang Perlu Diwaspadai
                  </h4>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">Batas Toleransi</span>
              </div>

              <div className="space-y-2.5">
                {analysis.flaggedCategories.map((item, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-xl border border-rose-100 shadow-2xs text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{item.category}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-md ${getUrgencyBadge(item.urgency)}`}>
                        Urgensi: {item.urgency}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between text-[11px]">
                      <span className="text-slate-500">Total Pengeluaran:</span>
                      <span className="font-mono font-bold text-rose-600">{formatIDR(item.spentAmount)}</span>
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      {item.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Saving Recommendations (Saran Penghematan Konkret) */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <h4 className="text-sm sm:text-base font-bold text-slate-900">
                  Rekomendasi Penghematan Taktis
                </h4>
              </div>
              <span className="text-xs text-slate-500">
                Langkah konkret & estimasi rupiah
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {analysis.savingRecommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-slate-50 transition-colors flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-200/70 text-slate-700 truncate">
                        {rec.category}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${getEffortBadge(rec.effortLevel)}`}>
                        {rec.effortLevel}
                      </span>
                    </div>

                    <h5 className="font-bold text-slate-900 text-xs sm:text-sm">
                      {rec.title}
                    </h5>

                    <p className="text-slate-600 text-xs leading-relaxed">
                      {rec.actionPlan}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                    <span className="text-slate-500 text-[11px]">Potensi Hemat:</span>
                    <span className="font-mono font-bold text-emerald-600">
                      +{formatIDR(rec.estimatedMonthlySavings)}/bln
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actionable Next Steps (3 Langkah Cepat Minggu Ini) */}
          <div className="p-4 rounded-xl bg-slate-100/80 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 shrink-0">
              <Zap className="w-4 h-4 text-amber-600" />
              <span className="font-bold text-slate-800">Aksi Cepat Minggu Ini:</span>
            </div>

            <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-2 text-slate-700">
              {analysis.actionableNextSteps.map((step, idx) => (
                <div key={idx} className="flex items-center gap-1.5 min-w-0">
                  <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="truncate">{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
