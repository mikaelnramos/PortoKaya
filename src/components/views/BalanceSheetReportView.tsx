import React, { useState } from 'react';
import { Asset, Liability, Transaction } from '../../types/wealth';
import {
  buildComprehensiveBalanceSheet,
  evaluateFinancialHealth,
  getAssetCategoryLabel,
} from '../../utils/wealthCalculations';
import { usePrivacy } from '../../utils/PrivacyContext';
import {
  Printer,
  ShieldCheck,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Building,
  CreditCard,
  Wallet,
  Coins,
} from 'lucide-react';

interface BalanceSheetReportViewProps {
  assets: Asset[];
  liabilities: Liability[];
  transactions: Transaction[];
}

export const BalanceSheetReportView: React.FC<BalanceSheetReportViewProps> = ({
  assets,
  liabilities,
  transactions,
}) => {
  const { displayIDR } = usePrivacy();
  const formatIDR = displayIDR;
  // Extract all distinct months available in transactions or default to current
  const allMonths = Array.from(
    new Set(transactions.map((t) => t.date.slice(0, 7)))
  ).sort().reverse();

  const [selectedMonth, setSelectedMonth] = useState<string>(
    allMonths[0] || '2026-03'
  );

  const balanceSheet = buildComprehensiveBalanceSheet(
    assets,
    liabilities,
    transactions,
    selectedMonth
  );

  const health = evaluateFinancialHealth(balanceSheet);

  const handlePrint = () => {
    window.print();
  };

  // Group assets for balance sheet presentation
  const cashAssets = assets.filter((a) => a.category === 'cash_equivalents');
  const investmentAssets = assets.filter(
    (a) =>
      a.category === 'capital_market' ||
      a.category === 'crypto_gold' ||
      a.category === 'pension_insurance'
  );
  const realPropertyAssets = assets.filter(
    (a) => a.category === 'real_estate' || a.category === 'vehicles_tangible'
  );

  // Group liabilities
  const shortTermDebts = liabilities.filter(
    (l) => l.category === 'credit_card' || l.termMonthsRemaining <= 12
  );
  const longTermDebts = liabilities.filter(
    (l) => l.category !== 'credit_card' && l.termMonthsRemaining > 12
  );

  return (
    <div className="space-y-6">
      {/* Top Controls (Hidden during print) */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Neraca Keuangan Pribadi & Laporan Bulanan
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Laporan akuntansi komprehensif posisi aset, kewajiban, kekayaan bersih, dan evaluasi rasio kesehatan
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {/* Month Selector */}
          <div className="flex items-center gap-1.5 text-xs">
            <Calendar className="w-4 h-4 text-slate-400" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 text-slate-900 bg-white"
            >
              {allMonths.map((m) => (
                <option key={m} value={m}>
                  Periode {m}
                </option>
              ))}
            </select>
          </div>

          {/* Print / Export PDF button */}
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak Laporan / PDF
          </button>
        </div>
      </div>

      {/* Printable Report Document Sheet */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-sm print:shadow-none print:border-none print:p-0">
        {/* Document Header */}
        <div className="border-b-2 border-slate-900 pb-5 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Laporan Keuangan & Neraca Pribadi
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                NERACA KEKAYAAN BERSIH KELUARGA
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Konsolidasi Aset Portofolio Keuangan, Properti Riil, dan Liabilitas
              </p>
            </div>

            <div className="text-left sm:text-right font-mono text-xs text-slate-600">
              <div>
                <span className="text-slate-400">Periode Pelaporan: </span>
                <span className="font-bold text-slate-900">{balanceSheet.periodLabel}</span>
              </div>
              <div className="mt-0.5">
                <span className="text-slate-400">Status Buku: </span>
                <span className="font-semibold text-emerald-700">Ditutup & Seimbang</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 1: Executive Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 mb-8">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Total Nilai Aset
            </span>
            <span className="text-lg font-extrabold text-slate-900 font-mono tabular-nums block mt-0.5">
              {formatIDR(balanceSheet.totalAssets)}
            </span>
            <span className="text-[10px] text-slate-400">Finansial + Properti</span>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Total Kewajiban
            </span>
            <span className="text-lg font-extrabold text-rose-600 font-mono tabular-nums block mt-0.5">
              {formatIDR(balanceSheet.totalLiabilities)}
            </span>
            <span className="text-[10px] text-slate-400">KPR, KKB & Kartu Kredit</span>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Kekayaan Bersih (Net Worth)
            </span>
            <span className="text-lg font-extrabold text-emerald-600 font-mono tabular-nums block mt-0.5">
              {formatIDR(balanceSheet.netWorth)}
            </span>
            <span className="text-[10px] text-emerald-700 font-semibold font-mono">
              {balanceSheet.netWorthChangePercent >= 0 ? '+' : ''}
              {balanceSheet.netWorthChangePercent.toFixed(1)}% dari bulan lalu
            </span>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Surplus Arus Kas Bulan Ini
            </span>
            <span className="text-lg font-extrabold text-indigo-600 font-mono tabular-nums block mt-0.5">
              +{formatIDR(balanceSheet.monthlySurplus)}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              Tingkat Tabungan: {balanceSheet.savingsRate.toFixed(0)}%
            </span>
          </div>
        </div>

        {/* Section 2: Standard Two-Column Balance Sheet */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* LEFT COLUMN: AKTIVA / ASET */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between">
              <span className="font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-emerald-400" />
                AKTIVA (ASET)
              </span>
              <span className="text-xs font-mono font-semibold">Nominal (IDR)</span>
            </div>

            <div className="p-4 space-y-5 text-xs">
              {/* I. Aset Lancar & Kas */}
              <div>
                <div className="flex items-center justify-between font-bold text-slate-900 pb-1.5 border-b border-slate-100">
                  <span>I. KAS & SETARA KAS (LIKUID)</span>
                  <span className="font-mono text-emerald-700">
                    {formatIDR(balanceSheet.cashAndEquivalents)}
                  </span>
                </div>
                <div className="mt-2 space-y-1.5 pl-2 text-slate-600">
                  {cashAssets.map((a) => (
                    <div key={a.id} className="flex justify-between items-center text-[11px]">
                      <span>{a.name}</span>
                      <span className="font-mono tabular-nums">{formatIDR(a.currentValue)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* II. Aset Investasi Keuangan */}
              <div>
                <div className="flex items-center justify-between font-bold text-slate-900 pb-1.5 border-b border-slate-100">
                  <span>II. PORTOFOLIO PASAR MODAL & INVESTASI</span>
                  <span className="font-mono text-emerald-700">
                    {formatIDR(
                      balanceSheet.capitalMarket +
                        balanceSheet.cryptoAndGold +
                        balanceSheet.pensionAndInsurance
                    )}
                  </span>
                </div>
                <div className="mt-2 space-y-1.5 pl-2 text-slate-600">
                  {investmentAssets.map((a) => (
                    <div key={a.id} className="flex justify-between items-center text-[11px]">
                      <div>
                        <span>{a.name}</span>
                        <span className="text-[10px] text-slate-400 block">
                          {getAssetCategoryLabel(a.category)}
                        </span>
                      </div>
                      <span className="font-mono tabular-nums">{formatIDR(a.currentValue)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* III. Aset Properti & Riil */}
              <div>
                <div className="flex items-center justify-between font-bold text-slate-900 pb-1.5 border-b border-slate-100">
                  <span>III. PROPERTI RIIL & ASET FISIK</span>
                  <span className="font-mono text-emerald-700">
                    {formatIDR(balanceSheet.totalRealAssets)}
                  </span>
                </div>
                <div className="mt-2 space-y-1.5 pl-2 text-slate-600">
                  {realPropertyAssets.map((a) => (
                    <div key={a.id} className="flex justify-between items-center text-[11px]">
                      <div>
                        <span>{a.name}</span>
                        <span className="text-[10px] text-slate-400 block">
                          {a.institutionOrLocation}
                        </span>
                      </div>
                      <span className="font-mono tabular-nums">{formatIDR(a.currentValue)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Total Assets Footing */}
            <div className="bg-slate-100/80 px-4 py-3 border-t-2 border-slate-300 flex items-center justify-between font-bold text-slate-900 text-sm">
              <span>TOTAL ASET (AKTIVA)</span>
              <span className="font-mono font-extrabold text-base text-slate-900 tabular-nums">
                {formatIDR(balanceSheet.totalAssets)}
              </span>
            </div>
          </div>

          {/* RIGHT COLUMN: PASIVA (KEWAJIBAN & EKUITAS) */}
          <div className="border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between">
            <div>
              <div className="bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between">
                <span className="font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-rose-400" />
                  PASIVA (KEWAJIBAN & EKUITAS)
                </span>
                <span className="text-xs font-mono font-semibold">Nominal (IDR)</span>
              </div>

              <div className="p-4 space-y-5 text-xs">
                {/* I. Kewajiban Jangka Pendek */}
                <div>
                  <div className="flex items-center justify-between font-bold text-slate-900 pb-1.5 border-b border-slate-100">
                    <span>I. KEWAJIBAN JANGKA PENDEK</span>
                    <span className="font-mono text-rose-700">
                      {formatIDR(balanceSheet.shortTermLiabilities)}
                    </span>
                  </div>
                  <div className="mt-2 space-y-1.5 pl-2 text-slate-600">
                    {shortTermDebts.length === 0 ? (
                      <span className="text-[11px] text-slate-400 italic">
                        Tidak ada kewajiban jangka pendek aktif
                      </span>
                    ) : (
                      shortTermDebts.map((l) => (
                        <div key={l.id} className="flex justify-between items-center text-[11px]">
                          <span>{l.name}</span>
                          <span className="font-mono tabular-nums">{formatIDR(l.currentBalance)}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* II. Kewajiban Jangka Panjang */}
                <div>
                  <div className="flex items-center justify-between font-bold text-slate-900 pb-1.5 border-b border-slate-100">
                    <span>II. KEWAJIBAN JANGKA PANJANG (KPR & KKB)</span>
                    <span className="font-mono text-rose-700">
                      {formatIDR(balanceSheet.longTermLiabilities)}
                    </span>
                  </div>
                  <div className="mt-2 space-y-1.5 pl-2 text-slate-600">
                    {longTermDebts.map((l) => (
                      <div key={l.id} className="flex justify-between items-center text-[11px]">
                        <div>
                          <span>{l.name}</span>
                          <span className="text-[10px] text-slate-400 block">
                            {l.lender} · Sisa {l.termMonthsRemaining} Bulan
                          </span>
                        </div>
                        <span className="font-mono tabular-nums">{formatIDR(l.currentBalance)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Subtotal Liabilities */}
                <div className="bg-rose-50/60 p-2.5 rounded-lg flex items-center justify-between font-bold text-rose-900 text-xs">
                  <span>TOTAL KEWAJIBAN (HUTANG)</span>
                  <span className="font-mono tabular-nums">
                    {formatIDR(balanceSheet.totalLiabilities)}
                  </span>
                </div>

                {/* III. Ekuitas / Kekayaan Bersih */}
                <div className="pt-2">
                  <div className="flex items-center justify-between font-bold text-slate-900 pb-1.5 border-b border-slate-100">
                    <span>III. EKUITAS (KEKAYAAN BERSIH / NET WORTH)</span>
                    <span className="font-mono text-emerald-700">
                      {formatIDR(balanceSheet.netWorth)}
                    </span>
                  </div>
                  <div className="mt-2 pl-2 text-slate-600 space-y-1 text-[11px]">
                    <div className="flex justify-between">
                      <span>Saldo Awal Ekuitas</span>
                      <span className="font-mono tabular-nums">
                        {formatIDR(balanceSheet.netWorth - balanceSheet.netWorthChangeFromPrevMonth)}
                      </span>
                    </div>
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Akumulasi Kenaikan Nilai & Surplus</span>
                      <span className="font-mono tabular-nums">
                        +{formatIDR(balanceSheet.netWorthChangeFromPrevMonth)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Total Pasiva Footing (Must Equal Total Assets!) */}
            <div className="bg-slate-100/80 px-4 py-3 border-t-2 border-slate-300 flex items-center justify-between font-bold text-slate-900 text-sm">
              <span>TOTAL PASIVA & EKUITAS</span>
              <span className="font-mono font-extrabold text-base text-slate-900 tabular-nums">
                {formatIDR(balanceSheet.totalLiabilities + balanceSheet.netWorth)}
              </span>
            </div>
          </div>
        </div>

        {/* Section 3: Financial Health Indicators & Diagnostic Ratios */}
        <div className="border border-slate-200 rounded-xl p-5 mb-8 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-sm">
                Analisis Rasio Kesehatan Finansial Otomatis
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Skor Kesehatan:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold font-mono">
                {health.score}/100 ({health.status})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-500 font-medium block">1. Ketahanan Dana Darurat</span>
              <span className="text-base font-bold font-mono text-slate-900 block mt-1">
                {balanceSheet.emergencyFundMonths.toFixed(1)} Bulan
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5 block">
                {balanceSheet.emergencyFundMonths >= 6 ? '✅ Ideal (6+ Bulan)' : '⚠️ Tingkatkan ke min 6 bln'}
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-500 font-medium block">2. Rasio Hutang / Aset</span>
              <span className="text-base font-bold font-mono text-slate-900 block mt-1">
                {balanceSheet.debtToAssetRatio.toFixed(1)}%
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5 block">
                {balanceSheet.debtToAssetRatio <= 35 ? '✅ Sangat Sehat (<35%)' : '⚠️ Melebihi batas aman'}
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-500 font-medium block">3. Beban Cicilan (Debt Service)</span>
              <span className="text-base font-bold font-mono text-slate-900 block mt-1">
                {balanceSheet.debtServiceRatio.toFixed(1)}%
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5 block">
                {balanceSheet.debtServiceRatio <= 35 ? '✅ Aman (<35% income)' : '⚠️ Porsi cicilan berat'}
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-500 font-medium block">4. Rasio Menabung & Investasi</span>
              <span className="text-base font-bold font-mono text-slate-900 block mt-1">
                {balanceSheet.savingsRate.toFixed(1)}%
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5 block">
                {balanceSheet.savingsRate >= 20 ? '✅ Produktif (>20%)' : '⚠️ Optimasi pengeluaran'}
              </span>
            </div>
          </div>

          {/* Actionable Recommendations */}
          <div className="mt-4 pt-4 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-800 block mb-2">
              Evaluasi & Rekomendasi Finansial:
            </span>
            <div className="space-y-2">
              {health.recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 text-xs p-2.5 rounded-lg bg-emerald-50/50 text-slate-700 border border-emerald-100/80"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-900">{rec.title}: </span>
                    <span>{rec.description}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Document Footer Signature */}
        <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 text-xs text-slate-500">
          <div>
            <p className="font-semibold text-slate-700">PortoKaya Personal Wealth Intelligence</p>
            <p className="text-[11px] text-slate-400">
              Dokumen neraca ini digenerate secara otomatis berdasarkan data transaksi dan mutasi aset terverifikasi.
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-[11px] text-slate-400">Tanggal Pencetakan Laporan:</p>
            <p className="font-mono font-medium text-slate-700">
              {new Date().toLocaleDateString('id-ID', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
