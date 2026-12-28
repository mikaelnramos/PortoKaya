import React, { useState } from 'react';
import { Transaction } from '../../types/wealth';
import { calculateUserStreak } from '../../utils/calendarBudgetCalculations';
import { formatIDR } from '../../utils/wealthCalculations';
import {
  Flame,
  CheckCircle2,
  Clock,
  Sparkles,
  Zap,
  Coffee,
  Utensils,
  Fuel,
  ShoppingBag,
  Smartphone,
  HeartHandshake,
  Check,
} from 'lucide-react';

interface DailyEngagementWidgetProps {
  transactions: Transaction[];
  onQuickLog: (category: string, description: string, amount: number) => void;
  onOpenFullLogModal?: () => void;
  compact?: boolean;
}

interface InstantCategoryOption {
  id: string;
  icon: React.ElementType;
  label: string;
  defaultDesc: string;
  category: string;
  defaultAmount: number;
}

const INSTANT_CATEGORIES: InstantCategoryOption[] = [
  {
    id: 'food',
    icon: Utensils,
    label: 'Makan & Minum',
    defaultDesc: 'Makan Siang / Kuliner',
    category: 'Gaya Hidup & Transportasi',
    defaultAmount: 35_000,
  },
  {
    id: 'coffee',
    icon: Coffee,
    label: 'Kopi & Camilan',
    defaultDesc: 'Kopi / Snack Harian',
    category: 'Gaya Hidup & Transportasi',
    defaultAmount: 25_000,
  },
  {
    id: 'fuel',
    icon: Fuel,
    label: 'Bensin & Ojol',
    defaultDesc: 'BBM / Transportasi Harian',
    category: 'Gaya Hidup & Transportasi',
    defaultAmount: 50_000,
  },
  {
    id: 'groceries',
    icon: ShoppingBag,
    label: 'Belanja Harian',
    defaultDesc: 'Kebutuhan Dapur & Minimarket',
    category: 'Kebutuhan Rumah Tangga & Anak',
    defaultAmount: 100_000,
  },
  {
    id: 'data_bill',
    icon: Smartphone,
    label: 'Pulsa & Paket Data',
    defaultDesc: 'Pulsa / Top-up Kuota Internet',
    category: 'Kebutuhan Rumah Tangga & Anak',
    defaultAmount: 50_000,
  },
  {
    id: 'charity',
    icon: HeartHandshake,
    label: 'Sedekah & Sosial',
    defaultDesc: 'Infaq / Donasi Harian',
    category: 'Gaya Hidup & Transportasi',
    defaultAmount: 20_000,
  },
];

const QUICK_INCREMENTS = [10_000, 20_000, 50_000, 100_000];

const DAILY_WISDOMS = [
  'Disiplin mencatat setiap pengeluaran kecil adalah langkah awal melindungi kekayaan masa depan.',
  'Aturan 24 Jam: Tunda pembelian non-esensial selama 1 hari untuk menghindari belanja impulsif.',
  'Kekayaan sejati bukan dari seberapa banyak yang Anda belanjakan, melainkan apa yang berhasil Anda pertahankan dan kembangkan.',
  'Konsistensi kecil setiap hari menghasilkan lompatan besar dalam neraca kekayaan Anda.',
];

export const DailyEngagementWidget: React.FC<DailyEngagementWidgetProps> = ({
  transactions,
  onQuickLog,
  compact = false,
}) => {
  const streak = calculateUserStreak(transactions);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Instant Transaction State with customizable nominal
  const [selectedCategory, setSelectedCategory] = useState<InstantCategoryOption>(
    INSTANT_CATEGORIES[0]
  );
  const [customAmount, setCustomAmount] = useState<string>(
    INSTANT_CATEGORIES[0].defaultAmount.toLocaleString('id-ID')
  );
  const [customDesc, setCustomDesc] = useState<string>(
    INSTANT_CATEGORIES[0].defaultDesc
  );

  // Daily wisdom rotation
  const todayDate = new Date();
  const dayIndex = todayDate.getDate() % DAILY_WISDOMS.length;
  const currentWisdom = DAILY_WISDOMS[dayIndex];

  // Handle category switch
  const handleSelectCategory = (cat: InstantCategoryOption) => {
    setSelectedCategory(cat);
    setCustomDesc(cat.defaultDesc);
    setCustomAmount(cat.defaultAmount.toLocaleString('id-ID'));
  };

  // Add increment to current nominal
  const handleAddIncrement = (inc: number) => {
    const current = parseFloat(customAmount.replace(/[^0-9]/g, '')) || 0;
    const nextVal = current + inc;
    setCustomAmount(nextVal.toLocaleString('id-ID'));
  };

  // Handle Instant Log Submission with Custom Amount
  const handleSubmitInstantLog = (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = parseFloat(customAmount.replace(/[^0-9]/g, ''));
    if (!amountVal || isNaN(amountVal) || amountVal <= 0) return;

    const descToUse = customDesc.trim() || selectedCategory.defaultDesc;
    onQuickLog(selectedCategory.category, descToUse, amountVal);

    setSuccessToast(`Tercatat: ${descToUse} (${formatIDR(amountVal)}) masuk ke buku kas hari ini!`);

    setTimeout(() => {
      setSuccessToast(null);
    }, 3200);
  };

  const parsedCurrentAmount = parseFloat(customAmount.replace(/[^0-9]/g, '')) || 0;

  return (
    <section
      className={`bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6 flex flex-col justify-between gap-4 ${
        compact ? 'rounded-3xl h-full' : 'rounded-2xl space-y-5'
      }`}
    >
      {/* Top Row: Streak Status & Hairline Counters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3.5">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/60 text-amber-600 shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 flex flex-wrap items-center gap-x-1.5">
              <span>Streak Pencatatan:</span>
              <span className="font-mono text-amber-600 tabular-nums">
                {streak.currentStreak} Hari Beruntun
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {streak.hasLoggedToday ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Transaksi hari ini sudah tercatat.
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  Belum ada mutasi hari ini — catat cepat dalam 1 klik.
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Hairline-separated quiet counters */}
        <div className="flex items-center gap-6 text-xs shrink-0">
          <div>
            <span className="text-slate-400 block text-[11px]">Hari Hemat</span>
            <span className="font-mono font-bold text-emerald-700 tabular-nums text-sm">
              {streak.noSpendDaysThisMonth} <span className="font-sans font-normal text-xs text-slate-400">hari</span>
            </span>
          </div>
          <div className="border-l border-slate-200 pl-6">
            <span className="text-slate-400 block text-[11px]">Total Tercatat</span>
            <span className="font-mono font-bold text-slate-900 tabular-nums text-sm">
              {streak.totalLoggedDays} <span className="font-sans font-normal text-xs text-slate-400">hari</span>
            </span>
          </div>
        </div>
      </div>

      {/* Quick Category Entry */}
      <div className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h4 className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-emerald-600" />
            <span>Catat Cepat Pengeluaran Harian</span>
          </h4>
          <span className="text-[11px] text-slate-400">
            Pilih kategori, sesuaikan nominal, langsung masuk buku kas
          </span>
        </div>

        {/* Category Selector */}
        <div
          className={`grid gap-2 ${
            compact ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
          }`}
        >
          {INSTANT_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory.id === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat)}
                className={`p-2.5 rounded-xl border transition-colors text-left flex items-center gap-2.5 cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-50/70 border-emerald-500 text-slate-900'
                    : 'bg-white hover:bg-slate-50 border-slate-200/80 text-slate-600 hover:text-slate-900'
                }`}
              >
                <div
                  className={`p-1.5 rounded-lg shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-semibold block truncate leading-tight">
                    {cat.label}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 block truncate mt-0.5 tabular-nums">
                    ~{formatIDR(cat.defaultAmount, true)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Single-Plane Quick Submit Bar */}
        <form
          onSubmit={handleSubmitInstantLog}
          className={`pt-3 border-t border-slate-100 ${
            compact
              ? 'grid grid-cols-1 sm:grid-cols-2 gap-3 items-end'
              : 'flex flex-col md:flex-row items-stretch md:items-end gap-3'
          }`}
        >
          {/* Custom Nominal Input */}
          <div className="flex-1">
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Nominal ({selectedCategory.label})
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-xs font-semibold text-slate-400">
                Rp
              </span>
              <input
                type="text"
                value={customAmount}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, '');
                  if (!raw) {
                    setCustomAmount('');
                    return;
                  }
                  setCustomAmount(Number(raw).toLocaleString('id-ID'));
                }}
                placeholder="0"
                className="w-full pl-9 pr-3 py-2 bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 rounded-xl text-sm font-bold font-mono tabular-nums text-slate-900 outline-none transition-colors"
                required
              />
            </div>
          </div>

          {/* Note Input */}
          <div className="flex-1">
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Keterangan
            </label>
            <input
              type="text"
              value={customDesc}
              onChange={(e) => setCustomDesc(e.target.value)}
              placeholder={selectedCategory.defaultDesc}
              className="w-full px-3 py-2 bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 rounded-xl text-xs text-slate-800 outline-none transition-colors placeholder:text-slate-400"
            />
          </div>

          {/* Quick Increment Adders */}
          <div className="shrink-0">
            <span className="text-[11px] font-medium text-slate-500 block mb-1">
              Tambah Cepat
            </span>
            <div className="flex items-center gap-1">
              {QUICK_INCREMENTS.map((inc) => (
                <button
                  type="button"
                  key={inc}
                  onClick={() => handleAddIncrement(inc)}
                  className="px-2.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-[11px] font-mono font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  +{inc >= 1000 ? `${inc / 1000}k` : inc}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={parsedCurrentAmount <= 0}
            className="shrink-0 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer h-[38px]"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>
              Catat {parsedCurrentAmount > 0 ? formatIDR(parsedCurrentAmount, true) : ''}
            </span>
          </button>
        </form>

        {/* Feedback Toast */}
        {successToast && (
          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{successToast}</span>
          </div>
        )}
      </div>

      {/* Subtle Wisdom Footer */}
      <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-400">
        <Sparkles className="w-3.5 h-3.5 text-emerald-600/70 shrink-0" />
        <span className="italic line-clamp-1">{currentWisdom}</span>
      </div>
    </section>
  );
};
