import React, { useState, useMemo } from 'react';
import { MonthlyBudget, Transaction } from '../../types/wealth';
import { calculate503020Budget } from '../../utils/savvrFeatures';
import { usePrivacy } from '../../utils/PrivacyContext';
import { Calculator, CalendarClock, Sparkles, CheckCircle2, Wallet } from 'lucide-react';

interface Budget503020CalculatorProps {
  selectedMonthKey: string;
  transactions: Transaction[];
  onApplyBudgets: (newBudgets: MonthlyBudget[]) => void;
}

export const Budget503020Calculator: React.FC<Budget503020CalculatorProps> = ({
  selectedMonthKey,
  transactions,
  onApplyBudgets,
}) => {
  const { displayIDR } = usePrivacy();
  const [isOpen, setIsOpen] = useState<boolean>(true);

  const monthIncome = useMemo(() => {
    return transactions
      .filter((t) => t.date.startsWith(selectedMonthKey) && t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions, selectedMonthKey]);

  const [incomeInput, setIncomeInput] = useState<string>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('portokaya_calc_income') : null;
    if (saved) return Number(saved).toLocaleString('id-ID');
    return monthIncome > 0 ? monthIncome.toLocaleString('id-ID') : '10.000.000';
  });

  const [paydayDay, setPaydayDay] = useState<number>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('portokaya_payday_day') : null;
    const parsed = saved ? parseInt(saved, 10) : 25;
    return Number.isFinite(parsed) && parsed >= 1 && parsed <= 31 ? parsed : 25;
  });

  const [appliedToast, setAppliedToast] = useState(false);

  const numericIncome = parseInt(incomeInput.replace(/[^0-9]/g, ''), 10) || 0;

  // Estimate spent in selected month (or current payday cycle)
  const spentThisPeriod = useMemo(() => {
    return transactions
      .filter(
        (t) =>
          t.date.startsWith(selectedMonthKey) &&
          (t.type === 'expense' || t.type === 'debt_payment')
      )
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions, selectedMonthKey]);

  const result = useMemo(
    () => calculate503020Budget(numericIncome, paydayDay, new Date(), spentThisPeriod),
    [numericIncome, paydayDay, spentThisPeriod]
  );

  const handleIncomeChange = (rawValue: string) => {
    const digits = rawValue.replace(/[^0-9]/g, '');
    const num = digits ? parseInt(digits, 10) : 0;
    setIncomeInput(digits ? num.toLocaleString('id-ID') : '');
    try {
      localStorage.setItem('portokaya_calc_income', String(num));
    } catch {
      // Ignore storage error
    }
  };

  const handlePaydayChange = (day: number) => {
    const clamped = Math.max(1, Math.min(31, day || 1));
    setPaydayDay(clamped);
    try {
      localStorage.setItem('portokaya_payday_day', String(clamped));
    } catch {
      // Ignore storage error
    }
  };

  const handleApply503020 = () => {
    if (numericIncome <= 0) return;
    const generated: MonthlyBudget[] = [
      {
        id: `b-503020-needs-${selectedMonthKey}`,
        monthKey: selectedMonthKey,
        category: 'Kebutuhan Pokok & Belanja',
        allocatedAmount: result.needsBudget,
        notes: '50% Rumus 50/30/20 (Kebutuhan)',
      },
      {
        id: `b-503020-wants-${selectedMonthKey}`,
        monthKey: selectedMonthKey,
        category: 'Hiburan & Liburan',
        allocatedAmount: result.wantsBudget,
        notes: '30% Rumus 50/30/20 (Keinginan)',
      },
      {
        id: `b-503020-savings-${selectedMonthKey}`,
        monthKey: selectedMonthKey,
        category: 'Investasi & Tabungan Rutin',
        allocatedAmount: result.savingsBudget,
        notes: '20% Rumus 50/30/20 (Tabungan & Investasi)',
      },
    ];
    onApplyBudgets(generated);
    setAppliedToast(true);
    setTimeout(() => setAppliedToast(false), 3200);
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200/75 overflow-hidden">
      <div className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/60 text-emerald-700 flex items-center justify-center shrink-0">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Kalkulator Budget 50/30/20 &amp; Jatah Aman Harian
            </h3>
            <p className="text-xs text-slate-500">
              Hitung batas aman belanja per hari sampai tanggal gajian berikutnya
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="text-xs font-medium text-emerald-700 hover:text-emerald-800 self-start sm:self-auto cursor-pointer"
        >
          {isOpen ? 'Sembunyikan' : 'Tampilkan'}
        </button>
      </div>

      {isOpen && (
        <div className="p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Inputs */}
            <div className="lg:col-span-5 flex flex-col justify-center space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-600">
                    Pendapatan Bersih / Bulan
                  </label>
                  {monthIncome > 0 && (
                    <button
                      type="button"
                      onClick={() => handleIncomeChange(String(monthIncome))}
                      className="text-[11px] font-medium text-emerald-700 hover:underline cursor-pointer"
                    >
                      Pakai bulan ini ({displayIDR(monthIncome, true)})
                    </button>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-xs font-semibold text-slate-400">Rp</span>
                  <input
                    type="text"
                    value={incomeInput}
                    onChange={(e) => handleIncomeChange(e.target.value)}
                    placeholder="10.000.000"
                    className="w-full pl-9 pr-3.5 py-2 text-sm font-mono font-bold rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-500 text-slate-900 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Tanggal Gajian Setiap Bulan (1–31)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={paydayDay}
                    onChange={(e) => handlePaydayChange(parseInt(e.target.value, 10))}
                    className="w-24 px-3 py-2 text-sm font-mono font-bold rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-500 text-slate-900 tabular-nums"
                  />
                  <span className="text-xs text-slate-500 flex items-center gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{result.daysUntilNextPayday} hari lagi menuju gajian</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Safe-to-Spend Focal Card (Matches Dashboard Hero) */}
            <div
              className={`lg:col-span-7 relative overflow-hidden rounded-2xl p-5 sm:p-6 flex flex-col justify-between text-white ${
                result.isOverBudget
                  ? 'bg-gradient-to-br from-rose-800 to-rose-950'
                  : 'bg-[#0c1d18]'
              }`}
            >
              {!result.isOverBudget && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_90%_15%,rgba(16,185,129,0.22),transparent_50%)]"
                />
              )}
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.1em] font-semibold text-emerald-300/90 flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5" />
                    Jatah Aman Harian (Safe-to-Spend)
                  </span>
                  <p className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums tracking-tight mt-1.5">
                    {displayIDR(result.safeToSpendPerDay)}
                    <span className="text-xs font-sans font-normal text-slate-300"> / hari</span>
                  </p>
                </div>
                <span className="text-xs font-mono text-emerald-200/90 shrink-0 tabular-nums">
                  {result.daysUntilNextPayday} hr tersisa
                </span>
              </div>

              <div className="relative z-10 mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <span>
                  Terpakai periode ini:{' '}
                  <strong className="font-mono text-white font-semibold tabular-nums">
                    {displayIDR(spentThisPeriod, true)}
                  </strong>
                </span>
                <span>
                  {result.isOverBudget ? 'Melebihi batas 80%: ' : 'Sisa ruang belanja: '}
                  <strong className={`font-mono font-semibold tabular-nums ${result.isOverBudget ? 'text-rose-200' : 'text-emerald-300'}`}>
                    {displayIDR(Math.abs(result.remainingSpendable), true)}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Hairline-Separated 50 / 30 / 20 Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-5 border-t border-slate-100">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-500" />
                  Kebutuhan (Needs)
                </span>
                <span className="font-mono text-[11px] font-bold text-sky-700">50%</span>
              </div>
              <p className="text-xl font-extrabold font-mono text-slate-900 tabular-nums">
                {displayIDR(result.needsBudget)}
              </p>
              <p className="text-[11px] text-slate-400">
                Makan pokok, tempat tinggal, utilitas, transport
              </p>
            </div>

            <div className="space-y-1 sm:border-l sm:border-slate-100 sm:pl-6">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  Keinginan (Wants)
                </span>
                <span className="font-mono text-[11px] font-bold text-amber-700">30%</span>
              </div>
              <p className="text-xl font-extrabold font-mono text-slate-900 tabular-nums">
                {displayIDR(result.wantsBudget)}
              </p>
              <p className="text-[11px] text-slate-400">
                Hiburan, ngopi, langganan, belanja non-esensial
              </p>
            </div>

            <div className="space-y-1 sm:border-l sm:border-slate-100 sm:pl-6">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Tabungan &amp; Investasi
                </span>
                <span className="font-mono text-[11px] font-bold text-emerald-700">20%</span>
              </div>
              <p className="text-xl font-extrabold font-mono text-slate-900 tabular-nums">
                {displayIDR(result.savingsBudget)}
              </p>
              <p className="text-[11px] text-slate-400">
                Dana darurat, saham, emas, reksadana &amp; pelunasan
              </p>
            </div>
          </div>

          {/* Apply Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
            {appliedToast ? (
              <span className="text-xs font-medium text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                3 pos anggaran 50/30/20 berhasil diterapkan untuk {selectedMonthKey}.
              </span>
            ) : (
              <span className="text-xs text-slate-400">
                Terapkan otomatis menjadi 3 pos anggaran bulan {selectedMonthKey}.
              </span>
            )}
            <button
              type="button"
              onClick={handleApply503020}
              disabled={numericIncome <= 0}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Terapkan ke Pos Anggaran</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
