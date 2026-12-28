import React from 'react';
import { Transaction } from '../../types/wealth';
import { usePrivacy } from '../../utils/PrivacyContext';

interface CashflowBarChartProps {
  transactions: Transaction[];
}

export const CashflowBarChart: React.FC<CashflowBarChartProps> = ({ transactions }) => {
  const { displayIDR } = usePrivacy();
  const months = ['2025-12', '2026-01', '2026-02', '2026-03'];
  const monthLabels: Record<string, string> = {
    '2025-12': 'Des 25',
    '2026-01': 'Jan 26',
    '2026-02': 'Feb 26',
    '2026-03': 'Mar 26',
  };

  const monthlyData = months.map((m) => {
    let income = 0;
    let expense = 0;

    for (const t of transactions) {
      if (t.date.startsWith(m)) {
        if (t.type === 'income') income += t.amount;
        if (t.type === 'expense' || t.type === 'debt_payment') expense += t.amount;
      }
    }

    const netSavings = income - expense;
    return {
      monthKey: m,
      label: monthLabels[m] || m,
      income,
      expense,
      netSavings,
    };
  });

  const maxVal = Math.max(
    ...monthlyData.map((d) => Math.max(d.income, d.expense))
  ) * 1.15 || 50_000_000;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
          Arus Kas &amp; Kapasitas Menabung
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Perbandingan pemasukan, pengeluaran &amp; surplus bersih
        </p>
      </div>

      <div className="divide-y divide-slate-100">
        {monthlyData.map((d) => {
          const incomePct = (d.income / maxVal) * 100;
          const expensePct = (d.expense / maxVal) * 100;
          const savingsRate = d.income > 0 ? (d.netSavings / d.income) * 100 : 0;

          return (
            <div key={d.monthKey} className="py-3.5 first:pt-1">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-slate-900 font-mono">{d.label}</span>
                <span className={`text-xs font-semibold font-mono tabular-nums ${d.netSavings >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {d.netSavings >= 0 ? '+' : '-'}{displayIDR(Math.abs(d.netSavings), true)} ({savingsRate.toFixed(0)}%)
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] text-slate-400 w-12 shrink-0">Masuk</span>
                  <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, incomePct)}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-slate-700 w-24 text-right">
                    {displayIDR(d.income, true)}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] text-slate-400 w-12 shrink-0">Keluar</span>
                  <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-rose-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, expensePct)}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-slate-700 w-24 text-right">
                    {displayIDR(d.expense, true)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-5 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
          <span>Pemasukan</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-rose-400" />
          <span>Pengeluaran + Cicilan</span>
        </div>
      </div>
    </div>
  );
};
