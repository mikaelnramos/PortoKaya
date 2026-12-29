import React, { useMemo, useState } from 'react';
import { Transaction } from '../../types/wealth';
import { usePrivacy } from '../../utils/PrivacyContext';
import {
  CashflowMode,
  ExpenseDimension,
  aggregateCashflowByDimension,
  computeDonutPlacements,
  getLatestCashflowMonth,
  shiftMonthKey,
} from '../../utils/expenseAnalytics';
import {
  ChevronLeft,
  ChevronRight,
  Info,
  Utensils,
  Home,
  Car,
  CreditCard,
  ShoppingBag,
  Smartphone,
  Wallet,
  Building2,
  Tag,
  ChevronDown,
  Trash2,
  Pencil,
  Plus,
  TrendingUp,
} from 'lucide-react';

interface ExpensesAnalyticsViewProps {
  transactions: Transaction[];
  onBackHome: () => void;
  onAddTransaction: (category?: string, type?: Transaction['type']) => void;
  onEditTransaction?: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

function getCategoryIcon(label: string, dimension: ExpenseDimension) {
  const lower = label.toLowerCase();
  if (dimension === 'account') {
    if (lower.includes('kartu') || lower.includes('kredit')) return CreditCard;
    if (lower.includes('tunai') || lower.includes('dompet')) return Wallet;
    return Building2;
  }
  if (lower.includes('makan') || lower.includes('kopi') || lower.includes('minum') || lower.includes('kuliner')) {
    return Utensils;
  }
  if (lower.includes('rumah tangga') || lower.includes('anak') || lower.includes('dapur') || lower.includes('belanja') || lower.includes('supermarket')) {
    return ShoppingBag;
  }
  if (lower.includes('kpr') || lower.includes('rumah') || lower.includes('listrik') || lower.includes('utilitas') || lower.includes('sewa')) {
    return Home;
  }
  if (lower.includes('kendaraan') || lower.includes('mobil') || lower.includes('bensin') || lower.includes('transport') || lower.includes('ojol')) {
    return Car;
  }
  if (lower.includes('kartu kredit') || lower.includes('hutang') || lower.includes('cicilan') || lower.includes('keuangan')) {
    return CreditCard;
  }
  if (lower.includes('pulsa') || lower.includes('hp') || lower.includes('internet') || lower.includes('telepon')) {
    return Smartphone;
  }
  if (lower.includes('gaji') || lower.includes('bonus') || lower.includes('dividen') || lower.includes('kupon') || lower.includes('sewa') || lower.includes('bisnis')) {
    return TrendingUp;
  }
  if (lower.includes('gaya hidup') || lower.includes('hiburan')) {
    return Tag;
  }
  return Tag;
}

export const ExpensesAnalyticsView: React.FC<ExpensesAnalyticsViewProps> = ({
  transactions,
  onBackHome,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}) => {
  const { displayIDR, isPrivacyMode } = usePrivacy();
  const [cashflowMode, setCashflowMode] = useState<CashflowMode>('expense');
  const [monthKey, setMonthKey] = useState<string>(() => getLatestCashflowMonth(transactions, 'expense'));
  const [dimension, setDimension] = useState<ExpenseDimension>('category');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);

  const isIncome = cashflowMode === 'income';
  const modeLabel = isIncome ? 'Pemasukan' : 'Pengeluaran';
  const amountSign = isIncome ? '+' : '-';
  const amountTextClass = isIncome ? 'text-emerald-600' : 'text-rose-500';
  const amountTextDarkClass = isIncome ? 'text-emerald-600' : 'text-rose-600';

  const analytics = useMemo(
    () => aggregateCashflowByDimension(transactions, monthKey, dimension, cashflowMode, 6),
    [transactions, monthKey, dimension, cashflowMode]
  );

  // Donut chart geometry (viewBox 340x320 gives ample room for outer floating % bubbles)
  const vbWidth = 340;
  const vbHeight = 320;
  const cx = vbWidth / 2;
  const cy = vbHeight / 2;
  const ringRadius = 104;
  const strokeWidth = 28;
  const circumference = 2 * Math.PI * ringRadius;
  const labelRadius = 112;

  const placements = useMemo(
    () => computeDonutPlacements(analytics.items, cx, cy, ringRadius, labelRadius),
    [analytics.items, cx, cy]
  );

  const activeItem = analytics.items.find((i) => i.id === selectedId) || null;
  const latestMonth = useMemo(
    () => getLatestCashflowMonth(transactions, cashflowMode),
    [transactions, cashflowMode]
  );

  const handleToggleItem = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const formattedCenterTotal = isPrivacyMode
    ? 'Rp •••••••'
    : displayIDR(analytics.totalAmount).replace(/^Rp\s*/, 'Rp');

  const avgPerTx =
    analytics.transactionCount > 0
      ? Math.round(analytics.totalAmount / analytics.transactionCount)
      : 0;
  const topSlice = analytics.items[0] || null;

  return (
    <div className="max-w-3xl lg:max-w-6xl mx-auto space-y-4 sm:space-y-5">
      {/* Top Bento Tile: Back · Month Stepper · Info & 3-Column Underline Tabs */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Top Bar: Back · Month Stepper · Info */}
        <div className="flex items-center justify-between px-4 sm:px-6 pt-4 pb-3">
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Kembali ke Beranda"
            className="p-2 -ml-2 rounded-full text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.2]" />
          </button>

          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => {
                setMonthKey((m) => shiftMonthKey(m, -1));
                setSelectedId(null);
              }}
              aria-label="Bulan sebelumnya"
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-[15px] sm:text-base font-bold text-slate-900 min-w-[116px] text-center tracking-tight">
              {analytics.monthLabel}
            </span>

            <button
              type="button"
              onClick={() => {
                setMonthKey((m) => shiftMonthKey(m, 1));
                setSelectedId(null);
              }}
              aria-label="Bulan berikutnya"
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowInfo((v) => !v)}
            aria-label="Informasi perhitungan pengeluaran"
            className={`p-1.5 rounded-full transition-colors cursor-pointer ${
              showInfo ? 'bg-blue-50 text-blue-600' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Info className="w-5 h-5" />
          </button>
        </div>

        {showInfo && (
          <div className="mx-4 sm:mx-6 mb-3 px-3.5 py-2.5 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-slate-700 leading-relaxed">
            {isIncome ? (
              <>
                Total pemasukan mencakup seluruh arus kas masuk (<strong>Pemasukan</strong> &amp; <strong>Penjualan Aset</strong>) pada bulan <strong>{analytics.monthLabel}</strong>. Ketuk potongan grafik atau kartu untuk melihat, mengedit, atau menghapus transaksinya.
              </>
            ) : (
              <>
                Total pengeluaran mencakup seluruh transaksi keluar (<strong>Pengeluaran</strong> &amp; <strong>Cicilan Hutang</strong>) pada bulan <strong>{analytics.monthLabel}</strong>. Ketuk potongan grafik atau kartu untuk melihat, mengedit, atau menghapus transaksinya.
              </>
            )}
          </div>
        )}

        {/* Mode Toggle: Pengeluaran | Pemasukan */}
        <div className="px-4 sm:px-6 pb-3 flex justify-center">
          <div
            role="tablist"
            aria-label="Mode arus kas"
            className="inline-flex items-center p-1 rounded-full bg-slate-100 border border-slate-200/70 text-xs font-semibold"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isIncome}
              onClick={() => {
                setCashflowMode('expense');
                setSelectedId(null);
              }}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                !isIncome
                  ? 'bg-white text-blue-600 shadow-2xs font-bold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isIncome}
              onClick={() => {
                setCashflowMode('income');
                setSelectedId(null);
              }}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                isIncome
                  ? 'bg-white text-emerald-600 shadow-2xs font-bold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Pemasukan
            </button>
          </div>
        </div>

        {/* 3-Column Underline Tabs: Kategori | Akun | Merchant */}
        <div className="grid grid-cols-3 border-t border-slate-100">
          {(
            [
              { key: 'category', label: 'Kategori' },
              { key: 'account', label: 'Akun' },
              { key: 'merchant', label: 'Merchant' },
            ] as const
          ).map((tab) => {
            const isActive = dimension === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setDimension(tab.key);
                  setSelectedId(null);
                }}
                className={`relative py-3.5 text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'text-slate-900 font-bold'
                    : 'text-slate-400 font-medium hover:text-slate-700'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 inset-x-6 sm:inset-x-12 h-[3px] rounded-t-full bg-blue-600"
                  />
                )}
              </button>
            );
          })}
        </div>

      </div>

      {/* Bento Body: Empty State or 12-Column Responsive Bento Grid */}
      {analytics.items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs px-6 py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            Belum ada {modeLabel.toLowerCase()} di {analytics.monthLabel}
          </h3>
          <p className="text-xs text-slate-500 mt-1.5 max-w-xs mx-auto leading-relaxed">
            Catat transaksi {modeLabel.toLowerCase()} baru atau pindah ke bulan yang memiliki riwayat transaksi.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
            {latestMonth !== monthKey && (
              <button
                type="button"
                onClick={() => setMonthKey(latestMonth)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                Ke Bulan Terakhir
              </button>
            )}
            <button
              type="button"
              onClick={() => onAddTransaction(undefined, isIncome ? 'income' : 'expense')}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Catat {modeLabel}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
          {/* Left Bento Tile (5 cols): Donut Chart + Pill Legend Chips */}
          <div className="lg:col-span-5 lg:sticky lg:top-20 bg-white rounded-3xl border border-slate-200/80 shadow-xs px-4 sm:px-6 py-6 space-y-5">
            {/* Vibrant Donut Chart with Floating Percentage Callout Bubbles */}
            <div className="relative mx-auto w-full max-w-[340px]">
              <svg
                viewBox={`0 0 ${vbWidth} ${vbHeight}`}
                className="w-full h-auto block select-none overflow-visible"
                role="img"
                aria-label={`Grafik distribusi pengeluaran ${analytics.monthLabel}`}
              >
                {/* Base soft ring track */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={ringRadius}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth={strokeWidth}
                />

                {/* Colored Segments with Crisp White Gap Dividers */}
                <g transform={`rotate(-90 ${cx} ${cy})`}>
                  {placements.map(({ item, dashLength, dashOffset }) => {
                    const isSelected = selectedId === item.id;
                    const isDimmed = selectedId !== null && !isSelected;
                    const gap = analytics.items.length > 1 ? 3.5 : 0;
                    const visibleLen = Math.max(0.5, dashLength - gap);

                    return (
                      <circle
                        key={item.id}
                        cx={cx}
                        cy={cy}
                        r={ringRadius}
                        fill="none"
                        stroke={item.color}
                        strokeWidth={isSelected ? strokeWidth + 5 : strokeWidth}
                        strokeDasharray={`${visibleLen} ${circumference}`}
                        strokeDashoffset={dashOffset - gap / 2}
                        strokeLinecap="butt"
                        opacity={isDimmed ? 0.35 : 1}
                        onClick={() => handleToggleItem(item.id)}
                        className="transition-all duration-200 cursor-pointer"
                      />
                    );
                  })}
                </g>

                {/* Crisp Center Total */}
                <text
                  x={cx}
                  y={cy - 10}
                  textAnchor="middle"
                  className="fill-slate-400"
                  style={{ fontSize: '12px', fontWeight: 500 }}
                >
                  {activeItem
                    ? activeItem.label.length > 22
                      ? `${activeItem.label.slice(0, 20)}…`
                      : activeItem.label
                    : `${modeLabel} ${analytics.monthLabel}`}
                </text>
                <text
                  x={cx}
                  y={cy + 16}
                  textAnchor="middle"
                  className="fill-slate-900 font-sans tabular-nums"
                  style={{
                    fontSize: formattedCenterTotal.length > 13 ? '21px' : '24px',
                    fontWeight: 800,
                    letterSpacing: '-0.025em',
                  }}
                >
                  {isPrivacyMode
                    ? 'Rp •••••••'
                    : displayIDR(activeItem ? activeItem.amount : analytics.totalAmount).replace(/^Rp\s*/, 'Rp')}
                </text>
              </svg>

              {/* Floating White Percentage Callout Bubbles (Positioned via % relative to viewBox) */}
              {placements.map(({ item, labelX, labelY }) => {
                const pctText = `${Math.round(item.percentage)}%`;
                if (Math.round(item.percentage) < 2) return null;
                const isSelected = selectedId === item.id;
                const isDimmed = selectedId !== null && !isSelected;

                return (
                  <button
                    key={`badge-${item.id}`}
                    type="button"
                    onClick={() => handleToggleItem(item.id)}
                    style={{
                      left: `${(labelX / vbWidth) * 100}%`,
                      top: `${(labelY / vbHeight) * 100}%`,
                      color: item.color,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full bg-white shadow-[0_3px_12px_rgba(15,23,42,0.12)] border border-slate-100 text-[12px] font-extrabold font-sans tabular-nums leading-none transition-all cursor-pointer ${
                      isSelected ? 'scale-110 ring-2 ring-blue-500/30 z-20' : 'z-10 hover:scale-105'
                    } ${isDimmed ? 'opacity-45' : 'opacity-100'}`}
                  >
                    {pctText}
                  </button>
                );
              })}
            </div>

            {/* Centered Compact Pill Legend Chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {analytics.items.map((item) => {
                const isSelected = selectedId === item.id;
                return (
                  <button
                    key={`legend-${item.id}`}
                    type="button"
                    onClick={() => handleToggleItem(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-[#f4f6f9] text-slate-600 hover:bg-slate-200/75'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="max-w-[165px] truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Bento Column (7 cols): KPI Strip + Expandable Breakdown Cards */}
          <div className="lg:col-span-7 space-y-4">
            {/* Compact 3-Cell Bento KPI Strip (desktop-forward, compact on mobile) */}
            <div className="hidden sm:grid grid-cols-3 gap-3">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4">
                <span className="text-[11px] font-medium text-slate-400 block">
                  {isIncome ? 'Total Masuk' : 'Total Keluar'}
                </span>
                <span className="text-base font-extrabold font-sans text-slate-900 tabular-nums mt-1 block truncate">
                  {isPrivacyMode
                    ? 'Rp •••••'
                    : displayIDR(analytics.totalAmount, true)}
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5 block">
                  {analytics.transactionCount} transaksi
                </span>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4">
                <span className="text-[11px] font-medium text-slate-400 block">
                  Rata-rata / Mutasi
                </span>
                <span className="text-base font-extrabold font-sans text-slate-900 tabular-nums mt-1 block truncate">
                  {isPrivacyMode ? 'Rp •••••' : displayIDR(avgPerTx, true)}
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5 block">
                  {isIncome ? 'per catatan masuk' : 'per catatan keluar'}
                </span>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 min-w-0">
                <span className="text-[11px] font-medium text-slate-400 block">
                  Pos Terbesar
                </span>
                <div className="flex items-center gap-1.5 mt-1 min-w-0">
                  {topSlice && (
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: topSlice.color }}
                    />
                  )}
                  <span className="text-sm font-bold text-slate-900 truncate">
                    {topSlice ? topSlice.label : '-'}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-blue-600 tabular-nums mt-0.5 block">
                  {topSlice ? `${Math.round(topSlice.percentage)}% dari total` : '—'}
                </span>
              </div>
            </div>

            {/* Clean Category Breakdown Bento Cards with Matching Left Color Strip */}
            <div className="space-y-3">
              {analytics.items.map((item) => {
                const Icon = getCategoryIcon(item.label, dimension);
                const isExpanded = selectedId === item.id;
                const pctRounded = Math.round(item.percentage);

                return (
                  <div
                    key={`card-${item.id}`}
                    className={`rounded-2xl bg-white border transition-all overflow-hidden ${
                      isExpanded
                        ? 'border-blue-200 shadow-sm'
                        : 'border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:border-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => handleToggleItem(item.id)}
                      className="relative w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left cursor-pointer"
                    >
                      {/* Colored vertical accent strip matching donut slice (requested reference style) */}
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2.5 bottom-2.5 w-[4px] rounded-r-full"
                        style={{ backgroundColor: item.color }}
                      />

                      <div className="flex items-center gap-3.5 pl-1.5 min-w-0">
                        <span
                          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                          style={{ backgroundColor: `${item.color}18`, color: item.color }}
                        >
                          <Icon className="w-[18px] h-[18px]" />
                        </span>

                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 truncate">
                            {item.label}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs mt-0.5 font-sans tabular-nums">
                            <span className="text-slate-500 font-semibold">{pctRounded}%</span>
                            <span className="text-slate-300" aria-hidden="true">•</span>
                            <span className={`${amountTextClass} font-semibold`}>
                              {amountSign}{isPrivacyMode ? 'Rp •••••' : displayIDR(item.amount).replace(/^Rp\s*/, 'Rp')}
                            </span>
                            <span className="text-slate-400 text-[11px] hidden sm:inline">
                              ({item.transactionCount} transaksi)
                            </span>
                          </div>
                        </div>
                      </div>

                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-blue-600' : ''
                        }`}
                      />
                    </button>

                    {/* Expandable Underlying Transactions */}
                    {isExpanded && (
                      <div className="border-t border-slate-100 bg-slate-50/60 divide-y divide-slate-100">
                        {item.transactions.map((tx) => (
                          <div
                            key={tx.id}
                            className="flex items-center justify-between gap-3 px-5 py-3 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-800 truncate">
                                {tx.description}
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5">
                                {tx.date}
                                {tx.sourceAccount ? ` · ${tx.sourceAccount}` : ''}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className={`font-sans font-bold ${amountTextDarkClass} tabular-nums mr-1`}>
                                {amountSign}{isPrivacyMode ? 'Rp •••' : displayIDR(tx.amount).replace(/^Rp\s*/, 'Rp')}
                              </span>
                              {onEditTransaction && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onEditTransaction(tx);
                                  }}
                                  aria-label={`Edit transaksi ${tx.description}`}
                                  className="p-1 text-slate-300 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteTransaction(tx.id);
                                }}
                                aria-label={`Hapus transaksi ${tx.description}`}
                                className="p-1 text-slate-300 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}

                        {dimension === 'category' && (
                          <div className="px-5 py-2.5 flex justify-end">
                            <button
                              type="button"
                              onClick={() => onAddTransaction(item.label, isIncome ? 'income' : 'expense')}
                              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Tambah ke {item.label}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
