import React, { useState, useEffect, useRef } from 'react';
import {
  Transaction,
  MonthlyBudget,
  Asset,
  Liability,
  FinancialGoal,
  AIFinancialAnalysis,
  AIHumorTone,
  AIAssistantMessage,
} from '../../types/wealth';
import {
  prepareComprehensiveFinancialPayload,
  requestAIFinancialAnalysis,
  askAIFinancialGuru,
  buildFinancialGuruContext,
} from '../../utils/aiSpendingService';
import { formatIDR } from '../../utils/wealthCalculations';
import { WEALTH_IMAGES } from '../../utils/wealthImages';
import {
  Sparkles,
  RefreshCw,
  Send,
  Building,
  CreditCard,
  PieChart,
  Target,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  TrendingUp,
  Coins,
  MessageCircleQuestion,
  HelpCircle,
  Flame,
  Laugh,
  Smile,
  Glasses,
  Bot,
  User,
  Zap,
  ShieldCheck,
  ChevronRight,
  Receipt,
  ArrowRight,
  Info,
} from 'lucide-react';

interface AIFinancialAdvisorViewProps {
  transactions: Transaction[];
  assets: Asset[];
  liabilities: Liability[];
  budgets?: MonthlyBudget[];
  goals?: FinancialGoal[];
  onNavigateTab?: (tab: 'dashboard' | 'assets' | 'liabilities' | 'transactions' | 'balancesheet' | 'goals' | 'calendar' | 'budget' | 'ai-advisor') => void;
  onAddTransactionClick?: () => void;
}

const PRESET_QUESTIONS = [
  'Boleh gak gue checkout barang impian / gadget baru bulan ini?',
  'Mendingan lunasin hutang dulu atau mulai investasi saham?',
  'Gimana cara muter kas nganggur biar gak kemakan inflasi?',
  'Kenapa akhir bulan dompet gue selalu megap-megap tipis?',
  'Berapa alokasi ideal dana darurat vs investasi portofolioku?',
];

export const AIFinancialAdvisorView: React.FC<AIFinancialAdvisorViewProps> = ({
  transactions,
  assets,
  liabilities,
  budgets = [],
  goals = [],
  onNavigateTab,
  onAddTransactionClick,
}) => {
  const [humorTone, setHumorTone] = useState<AIHumorTone>('lucu_roasting');
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'spending' | 'assets' | 'chat'>('overview');

  const [analysis, setAnalysis] = useState<AIFinancialAnalysis | null>(() => {
    try {
      const saved = localStorage.getItem('portokaya_ai_financial_analysis');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [apiNotice, setApiNotice] = useState<string | null>(null);

  // Interactive chat state
  const [chatMessages, setChatMessages] = useState<AIAssistantMessage[]>([
    {
      id: 'welcome-1',
      sender: 'ai',
      text: 'Halo Bosku! Gue PortoKaya AI Financial Guru. Tanya apa aja soal uang, kebiasaan belanja, atau muter asetmu. Gue bakal jawab pakai bahasa yang lucu, santai, tapi saran keuangannya 100% cerdas dan terukur! 🚀',
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat container to newest message
  useEffect(() => {
    if (activeSubTab === 'chat' && chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [chatMessages, isAsking, activeSubTab]);

  // Run analysis automatically on mount if no analysis exists
  useEffect(() => {
    if (!analysis && (transactions.length > 0 || assets.length > 0)) {
      handleRunFullAnalysis(humorTone);
    }
  }, []);

  const handleRunFullAnalysis = async (selectedTone: AIHumorTone = humorTone) => {
    setIsLoading(true);
    setApiNotice(null);

    const pkg = prepareComprehensiveFinancialPayload(
      transactions,
      assets,
      liabilities,
      budgets,
      goals,
      'Bulan Berjalan'
    );

    const result = await requestAIFinancialAnalysis(pkg, selectedTone);

    if (result.success && result.analysis) {
      setAnalysis(result.analysis);
      try {
        localStorage.setItem('portokaya_ai_financial_analysis', JSON.stringify(result.analysis));
      } catch (e) {
        console.error(e);
      }
    } else if (result.error) {
      setApiNotice(result.error);
    }

    setIsLoading(false);
  };

  const handleToneChange = (tone: AIHumorTone) => {
    setHumorTone(tone);
    if (activeSubTab !== 'chat') {
      handleRunFullAnalysis(tone);
    }
  };

  const handleSendQuestion = async (customQ?: string, isRetry = false) => {
    const q = (customQ || inputQuestion).trim();
    if (!q || isAsking) return;

    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const historySource = chatMessages.filter(
      (m) => !m.isError && m.id !== 'welcome-1' && m.id !== 'init'
    );
    const conversationHistory = historySource.slice(-8).map((m) => ({
      role: (m.sender === 'user' ? 'user' : 'model') as 'user' | 'model',
      text: m.text,
    }));

    if (!isRetry) {
      const userMsg: AIAssistantMessage = {
        id: `user-${Date.now()}`,
        sender: 'user',
        text: q,
        timestamp: nowTime,
      };
      setChatMessages((prev) => [...prev, userMsg]);
      setInputQuestion('');
    } else {
      // Remove the error message being retried
      setChatMessages((prev) => prev.filter((m) => !(m.isError && m.retryQuestion === q)));
    }

    setIsAsking(true);

    const summaryContext = buildFinancialGuruContext(
      transactions,
      assets,
      liabilities,
      budgets,
      goals
    );

    const res = await askAIFinancialGuru(q, humorTone, summaryContext, conversationHistory);

    if (!res.success) {
      const errorMsg: AIAssistantMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'ai',
        text: res.error || 'Dukun Finansial AI gagal merespons. Silakan coba lagi.',
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        isError: true,
        retryQuestion: q,
      };
      setChatMessages((prev) => [...prev, errorMsg]);
      setIsAsking(false);
      return;
    }

    let replyText = res.answer;
    if (res.funnyKeyTakeaway) {
      replyText += `\n\n💡 PUNCHLINE BIJAK: "${res.funnyKeyTakeaway}"`;
    }
    if (res.actionableTips && res.actionableTips.length > 0) {
      replyText += `\n\n📌 Aksi Nyata Minggu Ini:\n` + res.actionableTips.map((tip, i) => `${i + 1}. ${tip}`).join('\n');
    }

    const aiMsg: AIAssistantMessage = {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      text: replyText,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, aiMsg]);
    setIsAsking(false);
  };

  const currentTotalAssets = assets.reduce((s, a) => s + a.currentValue, 0);
  const currentTotalLiabilities = liabilities.reduce((s, l) => s + l.currentBalance, 0);
  const currentNetWorth = currentTotalAssets - currentTotalLiabilities;

  return (
    <div className="space-y-6">
      {/* Top Hero Banner: Private Wealth Advisory Editorial */}
      <div className="relative overflow-hidden bg-[#0c1d18] text-white rounded-3xl p-6 sm:p-8 shadow-sm border border-emerald-950/60">
        <img
          src={WEALTH_IMAGES.aiAdvisorBanner}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-70 pointer-events-none select-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#071511]/95 via-[#0c1d18]/86 to-[#0c1d18]/45"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="text-[11px] uppercase tracking-[0.12em] font-semibold text-emerald-300/90">
              AI Financial Advisor · Berbasis Data Portofolio Nyata
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              PortoKaya AI Financial Guru
            </h1>

            <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed max-w-xl">
              Analisis cerdas pola pengeluaran bulanan dan saran taktis pengelolaan aset langsung dari portofolio Anda — dibalut bahasa santai, kocak, tapi perhitungannya 100% presisi dan berbobot.
            </p>

            {/* Tone Selector Pills */}
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mr-1">
                Pilih Gaya Bahasa:
              </span>

              <button
                type="button"
                onClick={() => handleToneChange('lucu_roasting')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  humorTone === 'lucu_roasting'
                    ? 'bg-rose-500 text-white shadow-md ring-2 ring-rose-400/50 scale-105'
                    : 'bg-white/10 hover:bg-white/15 text-slate-200 border border-white/10'
                }`}
              >
                <Laugh className="w-3.5 h-3.5 text-yellow-300" />
                <span>Lucu & Roasting Savage</span>
              </button>

              <button
                type="button"
                onClick={() => handleToneChange('lucu_gemas')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  humorTone === 'lucu_gemas'
                    ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-400/50 scale-105'
                    : 'bg-white/10 hover:bg-white/15 text-slate-200 border border-white/10'
                }`}
              >
                <Smile className="w-3.5 h-3.5 text-yellow-300" />
                <span>Lucu Gemas & Suportif</span>
              </button>

              <button
                type="button"
                onClick={() => handleToneChange('smart_kalem')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  humorTone === 'smart_kalem'
                    ? 'bg-teal-500 text-slate-950 shadow-md ring-2 ring-teal-400/50 scale-105'
                    : 'bg-white/10 hover:bg-white/15 text-slate-200 border border-white/10'
                }`}
              >
                <Glasses className="w-3.5 h-3.5 text-teal-200" />
                <span>Smart & Kalem</span>
              </button>
            </div>
          </div>

          {/* Quick Action Button */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0 self-start lg:self-center">
            <button
              type="button"
              onClick={() => handleRunFullAnalysis(humorTone)}
              disabled={isLoading}
              className="px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 text-xs font-bold rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 stroke-[2.5] ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Menganalisis Data...' : 'Analisis Ulang Portofolio'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('chat')}
              className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-2xl border border-white/15 transition-all flex items-center justify-center gap-2"
            >
              <Bot className="w-4 h-4 text-purple-300" />
              <span>Tanya Dukun Finansial AI</span>
            </button>
          </div>
        </div>
      </div>

      {/* Notice Bar if API error occurs */}
      {apiNotice && (
        <div className="p-3.5 bg-rose-50 rounded-2xl border border-rose-200/90 text-xs text-rose-900 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Gagal Memuat Analisis AI: </span>
              <span>{apiNotice}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleRunFullAnalysis(humorTone)}
            disabled={isLoading}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold shrink-0 cursor-pointer disabled:opacity-60"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Navigation Tabs for AI Sections */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2 overflow-x-auto text-xs font-bold">
        <button
          type="button"
          onClick={() => setActiveSubTab('overview')}
          className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-2 ${
            activeSubTab === 'overview'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-4 h-4 text-yellow-400" />
          <span>Diagnosa & Ringkasan Lucu</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('spending')}
          className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-2 ${
            activeSubTab === 'spending'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Receipt className="w-4 h-4 text-rose-400" />
          <span>Pola Pengeluaran & Bocor Alus ({analysis?.spendingInsights?.length || 0})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('assets')}
          className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-2 ${
            activeSubTab === 'assets'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Building className="w-4 h-4 text-emerald-400" />
          <span>Saran Cerdas Kelola Aset ({analysis?.assetManagementAdvice?.length || 0})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('chat')}
          className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-2 ${
            activeSubTab === 'chat'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-purple-700 hover:bg-purple-50'
          }`}
        >
          <Bot className="w-4 h-4 text-purple-300" />
          <span>Tanya Guru AI ({chatMessages.length - 1} chat)</span>
        </button>
      </div>

      {/* Loading Skeleton */}
      {isLoading && activeSubTab !== 'chat' && (
        <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center space-y-4 shadow-sm animate-pulse">
          <div className="w-16 h-16 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center mx-auto animate-bounce">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            AI Sedang Membaca Transaksi & Mengocok Portofolio Aset Anda...
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Menghitung rasio tabungan, menelisik pos belanja kopi dan self-reward, serta meracik resep cerdas agar asetmu beranak pinak!
          </p>
        </div>
      )}

      {/* SUBTAB 1: OVERVIEW & MEME QUOTE */}
      {!isLoading && analysis && activeSubTab === 'overview' && (
        <div className="space-y-6">
          {/* Diagnosa Lucu & Meme Quote Card */}
          <div className="bg-gradient-to-r from-amber-50 via-rose-50 to-orange-50 rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-xs relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-amber-200/60">
              <div>
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                  <Flame className="w-3.5 h-3.5 text-rose-500" />
                  Diagnosa Keuangan Resmi
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {analysis.funnyTitle}
                </h2>
              </div>

              <div className="flex items-center gap-2 self-start md:self-auto">
                <span className="px-3.5 py-1.5 rounded-full bg-rose-500 text-white text-xs font-black shadow-xs flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-yellow-300" />
                  <span>{analysis.healthRating}</span>
                </span>
              </div>
            </div>

            {/* Meme Quote Box */}
            <div className="mt-4 p-4 rounded-2xl bg-white/90 border border-amber-300/60 shadow-2xs flex items-start gap-3">
              <span className="text-2xl">📢</span>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">
                  Kutipan Ngena Hari Ini:
                </span>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 italic mt-0.5">
                  "{analysis.financialMemeQuote}"
                </p>
              </div>
            </div>

            {/* Executive Summary */}
            <p className="text-xs sm:text-sm text-slate-700 mt-4 leading-relaxed font-medium">
              {analysis.executiveSummary}
            </p>

            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-amber-200/60 text-xs">
              <div className="bg-white/80 p-3 rounded-xl border border-amber-200/50">
                <span className="text-slate-500 block text-[11px]">Kekayaan Bersih</span>
                <span className="font-mono font-bold text-slate-900 text-sm sm:text-base tabular-nums">
                  {formatIDR(currentNetWorth, true)}
                </span>
              </div>

              <div className="bg-white/80 p-3 rounded-xl border border-amber-200/50">
                <span className="text-slate-500 block text-[11px]">Total Aset Aktif</span>
                <span className="font-mono font-bold text-emerald-700 text-sm sm:text-base tabular-nums">
                  {formatIDR(currentTotalAssets, true)}
                </span>
              </div>

              <div className="bg-white/80 p-3 rounded-xl border border-amber-200/50">
                <span className="text-slate-500 block text-[11px]">Total Kewajiban</span>
                <span className="font-mono font-bold text-rose-600 text-sm sm:text-base tabular-nums">
                  {formatIDR(currentTotalLiabilities, true)}
                </span>
              </div>

              <div className="bg-white/80 p-3 rounded-xl border border-amber-200/50">
                <span className="text-slate-500 block text-[11px]">Potensi Optimasi Dana</span>
                <span className="font-mono font-bold text-teal-700 text-sm sm:text-base tabular-nums">
                  +{formatIDR(analysis.totalPotentialOptimization || 0, true)}/bln
                </span>
              </div>
            </div>
          </div>

          {/* Quick Dual Teasers: Spending vs Assets */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Spending Teaser Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                      <Receipt className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                      Pola Pengeluaran & Bocor Alus
                    </h3>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                    {analysis.flaggedLeaks?.length || 0} Pos Bocor
                  </span>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">
                  Terdeteksi {analysis.spendingInsights?.length} pola perilaku belanja berulang yang diam-diam menggerus saldo tabunganmu tiap bulan.
                </p>

                {analysis.spendingInsights?.[0] && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
                    <span className="font-bold text-slate-800 block">
                      {analysis.spendingInsights[0].title}
                    </span>
                    <p className="text-slate-600 italic text-[11px] mt-1">
                      "{analysis.spendingInsights[0].roastOrJoke}"
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveSubTab('spending')}
                className="mt-4 w-full py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Bongkar Pola Pengeluaran</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Asset Management Teaser Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                      <Building className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                      Saran Cerdas Kelola Aset
                    </h3>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {analysis.assetManagementAdvice?.length || 0} Strategi Aset
                  </span>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">
                  Evaluasi alokasi kas nganggur, portofolio saham, properti, dan optimasi cicilan agar kekayaanmu tumbuh maksimal.
                </p>

                {analysis.assetManagementAdvice?.[0] && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
                    <span className="font-bold text-slate-800 block">
                      {analysis.assetManagementAdvice[0].assetCategory}
                    </span>
                    <p className="text-slate-600 text-[11px] mt-1">
                      {analysis.assetManagementAdvice[0].smartStrategy}
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveSubTab('assets')}
                className="mt-4 w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Pelajari Strategi Aset</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Tobat Steps Checklist */}
          {analysis.tobatSteps && analysis.tobatSteps.length > 0 && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-teal-600" />
                  <span>Aksi Nyata & Tobat Finansial Minggu Ini:</span>
                </h3>
                <span className="text-xs text-slate-400">Kerjakan satu per satu</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {analysis.tobatSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-50 hover:bg-emerald-50/50 rounded-2xl border border-slate-200 flex items-start gap-3 transition-colors text-xs"
                  >
                    <span className="w-6 h-6 rounded-full bg-slate-900 text-white font-mono font-bold flex items-center justify-center shrink-0 text-[11px]">
                      {idx + 1}
                    </span>
                    <span className="text-slate-800 font-medium leading-relaxed pt-0.5">
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 2: SPENDING PATTERNS & BOCOR ALUS */}
      {!isLoading && analysis && activeSubTab === 'spending' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Pola Pengeluaran & Deteksi Bocor Alus
              </h3>
              <p className="text-xs text-slate-500">
                AI membongkar kemana larinya uangmu berdasarkan riwayat transaksi localStorage
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold">
              Mode {humorTone === 'lucu_roasting' ? 'Roasting' : 'Humor'}
            </span>
          </div>

          {/* Spending Insights Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analysis.spendingInsights?.map((item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">
                      Insight #{idx + 1}
                    </span>
                    <Laugh className="w-4 h-4 text-amber-500" />
                  </div>

                  <h4 className="text-base font-bold text-slate-900">{item.title}</h4>

                  {/* Roast / Joke box */}
                  <div className="mt-2.5 p-3 rounded-2xl bg-rose-50/80 border border-rose-200 text-xs text-rose-900 italic font-medium leading-relaxed">
                    "{item.roastOrJoke}"
                  </div>

                  {/* Observation */}
                  <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                    <strong className="text-slate-800">Fakta Data: </strong>
                    {item.observation}
                  </p>
                </div>

                {/* Actionable Advice */}
                <div className="pt-3 border-t border-slate-100 text-xs">
                  <span className="font-bold text-teal-700 block mb-0.5">Saran Solusi Cerdas:</span>
                  <p className="text-slate-700">{item.actionableAdvice}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Flagged Leaks Section */}
          {analysis.flaggedLeaks && analysis.flaggedLeaks.length > 0 && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    Daftar Pos Pengeluaran yang Berpotensi Bocor Alus:
                  </h3>
                </div>
                <span className="text-xs text-slate-400">Segera evaluasi</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {analysis.flaggedLeaks.map((leak, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-xs sm:text-sm">
                        {leak.category}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          leak.urgency.includes('Tinggi')
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {leak.urgency}
                      </span>
                    </div>

                    <div className="font-mono text-sm font-bold text-rose-600">
                      Terpakai: {formatIDR(leak.spentAmount)}
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed italic">
                      "{leak.funnyReason}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Saving & Investment Hacks */}
          {analysis.savingAndInvestmentHacks && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-500" />
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    Hack Hemat & Alokasi Cuan:
                  </h3>
                </div>
                <span className="text-xs font-bold text-emerald-700 font-mono">
                  Potensi Hemat: +{formatIDR(analysis.totalPotentialOptimization || 0, true)}/bln
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {analysis.savingAndInvestmentHacks.map((hack, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 mb-1">
                        <span>Tingkat Usaha:</span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800">
                          {hack.funDifficulty}
                        </span>
                      </div>
                      <h5 className="font-bold text-slate-900 text-xs">{hack.title}</h5>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                        {hack.actionPlan}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-200 text-[11px] font-mono font-bold text-emerald-700">
                      +{formatIDR(hack.estimatedMonthlyImpact, true)}/bulan
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 3: ASSET MANAGEMENT ADVICE */}
      {!isLoading && analysis && activeSubTab === 'assets' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Saran Cerdas Pengelolaan Aset & Portofolio
              </h3>
              <p className="text-xs text-slate-500">
                Strategi nyata mengoptimalkan kas, reksadana, saham, properti, dan pelunasan hutang
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigateTab && onNavigateTab('assets')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 flex items-center gap-1"
              >
                <span>Buka Portofolio Aset</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Asset Advice Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {analysis.assetManagementAdvice?.map((advice, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5" />
                      {advice.assetCategory}
                    </span>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      Strategi #{idx + 1}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                    <strong className="text-slate-900">Kondisi Riil: </strong>
                    {advice.currentCondition}
                  </div>

                  {/* Humorous Take / Roasting Aset */}
                  <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 italic leading-relaxed">
                    <span className="font-bold not-italic text-amber-950 block text-[10px] uppercase mb-0.5">
                      Catatan Dukun Finansial:
                    </span>
                    "{advice.humorousTake}"
                  </div>

                  {/* Smart Strategy */}
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-900 block">
                      Rekomendasi Tindakan Cerdas:
                    </span>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium">
                      {advice.smartStrategy}
                    </p>
                  </div>
                </div>

                {/* Potential Impact */}
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between">
                  <span className="font-semibold text-emerald-900">Potensi Dampak:</span>
                  <span className="font-bold text-emerald-700">{advice.potentialImpact}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Portfolio Rebalancing Guide */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-6 sm:p-7 shadow-md">
            <h4 className="text-base font-bold flex items-center gap-2 mb-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Panduan Emas Alokasi Aset PortoKaya</span>
            </h4>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed mb-4">
              Keseimbangan aset terbaik: <strong>Kas Likuid</strong> (3-6 bulan pengeluaran) + <strong>Pasar Modal</strong> (Saham/SBN/Emas untuk pertumbuhan) + <strong>Properti Riil</strong> (Kekayaan jangka panjang & sewa) dikurangi <strong>Hutang Terkendali</strong> (&lt;30% aset).
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[11px]">1. Kas & Dana Darurat</span>
                <span className="text-emerald-400 font-bold block mt-0.5">Likuiditas 24 Jam</span>
                <span className="text-[10px] text-slate-300">Siap sedia saat krisis tanpa perlu jual aset rugi.</span>
              </div>

              <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[11px]">2. Pasar Modal (DCA)</span>
                <span className="text-yellow-400 font-bold block mt-0.5">Lawan Inflasi</span>
                <span className="text-[10px] text-slate-300">Rutin beli saham bluechip & reksadana dari sisa gaji.</span>
              </div>

              <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[11px]">3. Lunasi Bunga Tinggi</span>
                <span className="text-rose-400 font-bold block mt-0.5">Bebaskan Cashflow</span>
                <span className="text-[10px] text-slate-300">Prioritaskan kartu kredit & pinjaman konsumtif.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 4: INTERACTIVE Q&A (TANYA GURU FINANSIAL AI LUCU) */}
      {activeSubTab === 'chat' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[650px]">
          {/* Chat Header */}
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center font-bold text-lg shadow-xs">
                🤖
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-1.5">
                  <span>Tanya Dukun Finansial AI</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                    Mode {humorTone === 'lucu_roasting' ? 'Kocak & Roasting' : humorTone === 'lucu_gemas' ? 'Gemas & Suportif' : 'Smart & Kalem'}
                  </span>
                </h4>
                <p className="text-[11px] text-slate-500">
                  Konsultasikan keputusan belanja, beli gadget, atau muter aset secara personal
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setChatMessages([
                  {
                    id: 'init',
                    sender: 'ai',
                    text: 'Riwayat percakapan dibersihkan! Mau tanya apa lagi bosku? Jangan ragu buat tanya soal dompet atau aset!',
                    timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
                  },
                ]);
              }}
              className="text-xs text-slate-400 hover:text-slate-600 px-2 py-1"
            >
              Hapus Obrolan
            </button>
          </div>

          {/* Quick Preset Questions Chips */}
          <div className="px-4 py-2.5 bg-slate-50/50 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto text-[11px]">
            <span className="font-bold text-slate-400 shrink-0 flex items-center gap-1 mr-1">
              <HelpCircle className="w-3.5 h-3.5" />
              Pertanyaan Cepat:
            </span>
            {PRESET_QUESTIONS.map((pq, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendQuestion(pq)}
                disabled={isAsking}
                className="px-2.5 py-1 rounded-lg bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-700 border border-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {pq}
              </button>
            ))}
          </div>

          {/* Chat Messages Stream */}
          <div ref={chatContainerRef} className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  msg.sender === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                    msg.sender === 'user'
                      ? 'bg-slate-900 text-white'
                      : 'bg-purple-600 text-white'
                  }`}
                >
                  {msg.sender === 'user' ? <User className="w-4 h-4" /> : '🤖'}
                </div>

                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-3xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.sender === 'user'
                      ? 'bg-slate-900 text-white rounded-tr-xs shadow-xs'
                      : msg.isError
                      ? 'bg-rose-50 text-rose-900 rounded-tl-xs border border-rose-200 shadow-2xs'
                      : 'bg-slate-100 text-slate-900 rounded-tl-xs border border-slate-200/80 shadow-2xs'
                  }`}
                >
                  {msg.isError && (
                    <div className="flex items-center gap-1.5 font-bold text-rose-700 text-xs mb-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Oops, Gagal Menjawab</span>
                    </div>
                  )}
                  {msg.text}
                  {msg.isError && msg.retryQuestion && (
                    <div className="mt-2.5">
                      <button
                        type="button"
                        onClick={() => handleSendQuestion(msg.retryQuestion, true)}
                        disabled={isAsking}
                        className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Coba Lagi</span>
                      </button>
                    </div>
                  )}
                  <div
                    className={`text-[10px] mt-2 font-mono ${
                      msg.sender === 'user'
                        ? 'text-slate-400 text-right'
                        : msg.isError
                        ? 'text-rose-500'
                        : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            ))}

            {isAsking && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center shrink-0 text-xs">
                  🤖
                </div>
                <div className="bg-slate-100 text-slate-600 rounded-3xl rounded-tl-xs p-4 text-xs flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600 animate-spin" />
                  <span>Dukun Finansial AI lagi ngetik jawaban kocak & cerdas...</span>
                </div>
              </div>
            )}
          </div>

          {/* Chat Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendQuestion();
            }}
            className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputQuestion}
              onChange={(e) => setInputQuestion(e.target.value)}
              placeholder="Ketik pertanyaan keuanganmu (misal: 'Boleh gak gue beli kopi tiap hari?')..."
              className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 text-xs sm:text-sm bg-white text-slate-900"
            />

            <button
              type="submit"
              disabled={!inputQuestion.trim() || isAsking}
              className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white text-xs sm:text-sm font-bold rounded-2xl transition-colors flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed shadow-xs shrink-0"
            >
              <span>Kirim</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
