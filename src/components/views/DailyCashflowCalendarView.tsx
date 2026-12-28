import React, { useState, useMemo } from 'react';
import { Transaction } from '../../types/wealth';
import { calculateDailyCashflowCalendar } from '../../utils/calendarBudgetCalculations';
import { formatIDR } from '../../utils/wealthCalculations';
import { DayDetailModal } from '../modals/DayDetailModal';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  TrendingUp,
  TrendingDown,
  Sparkles,
  ShieldCheck,
  Plus,
} from 'lucide-react';

interface DailyCashflowCalendarViewProps {
  transactions: Transaction[];
  onAddTransaction: (initialDate?: string) => void;
  onDeleteTransaction: (id: string) => void;
}

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const WEEKDAY_NAMES = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export const DailyCashflowCalendarView: React.FC<DailyCashflowCalendarViewProps> = ({
  transactions,
  onAddTransaction,
  onDeleteTransaction,
}) => {
  // Default to current month or latest transaction month (e.g. 2026-03)
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('2026-03');
  const [selectedDayDate, setSelectedDayDate] = useState<string | null>(null);

  const [yearStr, monthStr] = selectedMonthKey.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10); // 1-indexed

  // Month navigation
  const handlePrevMonth = () => {
    let newYear = year;
    let newMonth = month - 1;
    if (newMonth < 1) {
      newMonth = 12;
      newYear -= 1;
    }
    setSelectedMonthKey(`${newYear}-${String(newMonth).padStart(2, '0')}`);
  };

  const handleNextMonth = () => {
    let newYear = year;
    let newMonth = month + 1;
    if (newMonth > 12) {
      newMonth = 1;
      newYear += 1;
    }
    setSelectedMonthKey(`${newYear}-${String(newMonth).padStart(2, '0')}`);
  };

  const handleCurrentMonth = () => {
    const now = new Date();
    setSelectedMonthKey(
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    );
  };

  // Compute calendar metrics
  const calendarData = useMemo(() => {
    return calculateDailyCashflowCalendar(transactions, selectedMonthKey);
  }, [transactions, selectedMonthKey]);

  // First day of month day-of-week offset (Monday = 0, Sunday = 6)
  const firstDayOfWeek = useMemo(() => {
    const d = new Date(year, month - 1, 1).getDay(); // Sunday is 0, Monday is 1
    return d === 0 ? 6 : d - 1; // convert to Monday=0, Sunday=6
  }, [year, month]);

  // Today string
  const todayStr = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }, []);

  // Selected day object for modal
  const selectedDaySummary = useMemo(() => {
    if (!selectedDayDate) return null;
    return calendarData.days.find((d) => d.date === selectedDayDate) || null;
  }, [calendarData, selectedDayDate]);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Kalender Arus Kas Harian
            </h2>
            <p className="text-sm text-slate-500">
              Pantau surplus dan defisit kas bersih harian untuk menjaga konsistensi keuangan
            </p>
          </div>
        </div>

        {/* Month selector & quick action */}
        <div className="flex items-center space-x-2 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center bg-slate-100/80 rounded-xl p-1 border border-slate-200">
            <button
              onClick={handlePrevMonth}
              aria-label="Bulan Lalu"
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="px-3 py-1 font-semibold text-slate-800 text-sm min-w-[130px] text-center">
              {MONTH_NAMES[month - 1]} {year}
            </span>
            <button
              onClick={handleNextMonth}
              aria-label="Bulan Depan"
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={handleCurrentMonth}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
          >
            Hari Ini
          </button>

          <button
            onClick={() => onAddTransaction()}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-medium rounded-xl shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Catat Kas</span>
          </button>
        </div>
      </div>

      {/* Monthly Cashflow Performance Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Income */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Pemasukan Bulan Ini</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-lg font-bold text-slate-800 font-mono tabular-nums">
            {formatIDR(calendarData.totalMonthIncome)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Total arus kas masuk
          </p>
        </div>

        {/* Total Expense */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Pengeluaran Bulan Ini</span>
            <TrendingDown className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-lg font-bold text-slate-800 font-mono tabular-nums">
            {formatIDR(calendarData.totalMonthExpense)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Biaya hidup & cicilan
          </p>
        </div>

        {/* Monthly Net Cashflow */}
        <div
          className={`p-4 rounded-xl border shadow-xs ${
            calendarData.totalMonthNet >= 0
              ? 'bg-emerald-50/50 border-emerald-200/80'
              : 'bg-rose-50/50 border-rose-200/80'
          }`}
        >
          <div className="flex items-center justify-between text-slate-600 mb-1">
            <span className="text-xs font-semibold">Net Cashflow Bulanan</span>
            <Sparkles
              className={`w-4 h-4 ${
                calendarData.totalMonthNet >= 0
                  ? 'text-emerald-600'
                  : 'text-rose-600'
              }`}
            />
          </div>
          <p
            className={`text-lg font-bold font-mono tabular-nums ${
              calendarData.totalMonthNet >= 0
                ? 'text-emerald-700'
                : 'text-rose-700'
            }`}
          >
            {calendarData.totalMonthNet >= 0 ? '+' : ''}
            {formatIDR(calendarData.totalMonthNet)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {calendarData.totalMonthNet >= 0
              ? 'Surplus tabungan bertambah'
              : 'Defisit kas bulan ini'}
          </p>
        </div>

        {/* Habits & Discipline Summary */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Prestasi Disiplin</span>
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="flex items-center space-x-3 mt-1">
            <div className="text-center">
              <span className="text-base font-bold text-emerald-600 font-mono">
                {calendarData.surplusDaysCount}
              </span>
              <p className="text-[10px] text-slate-500">Hari Surplus</p>
            </div>
            <div className="h-6 w-px bg-slate-200"></div>
            <div className="text-center">
              <span className="text-base font-bold text-rose-500 font-mono">
                {calendarData.deficitDaysCount}
              </span>
              <p className="text-[10px] text-slate-500">Hari Defisit</p>
            </div>
            <div className="h-6 w-px bg-slate-200"></div>
            <div className="text-center">
              <span className="text-base font-bold text-amber-600 font-mono">
                {calendarData.noSpendDaysCount}
              </span>
              <p className="text-[10px] text-slate-500">No-Spend</p>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar Grid Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Weekday Header */}
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider py-3">
          {WEEKDAY_NAMES.map((name, i) => (
            <div
              key={name}
              className={i >= 5 ? 'text-rose-500 font-bold' : ''}
            >
              {name}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
          {/* Empty cells before month start */}
          {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
            <div
              key={`empty-${idx}`}
              className="min-h-[96px] bg-slate-50/40 p-2 opacity-40 select-none"
            />
          ))}

          {/* Actual days in month */}
          {calendarData.days.map((daySummary) => {
            const isToday = daySummary.date === todayStr;
            const hasActivity = daySummary.transactionCount > 0;
            const isSurplus = daySummary.net > 0;
            const isDeficit = daySummary.net < 0;

            return (
              <div
                key={daySummary.date}
                onClick={() => setSelectedDayDate(daySummary.date)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    setSelectedDayDate(daySummary.date);
                  }
                }}
                className={`min-h-[105px] p-2.5 transition-all flex flex-col justify-between cursor-pointer group hover:bg-slate-50 relative ${
                  isToday
                    ? 'ring-2 ring-emerald-500 ring-inset bg-emerald-50/20'
                    : ''
                }`}
              >
                {/* Date header inside cell */}
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                      isToday
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-700 group-hover:text-slate-900'
                    }`}
                  >
                    {daySummary.dayNumber}
                  </span>

                  {daySummary.isNoSpendDay && hasActivity && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium">
                      Hemat ✨
                    </span>
                  )}
                  {daySummary.isNoSpendDay && !hasActivity && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium">
                      No Spend
                    </span>
                  )}
                </div>

                {/* Net Cashflow indicator */}
                <div className="my-1.5 space-y-1">
                  {hasActivity ? (
                    <div>
                      {/* Daily Net Badge */}
                      <div
                        className={`text-xs font-bold font-mono tabular-nums px-1.5 py-0.5 rounded-md text-left flex items-center justify-between ${
                          isSurplus
                            ? 'bg-emerald-100/80 text-emerald-800'
                            : isDeficit
                            ? 'bg-rose-100/80 text-rose-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <span>Net:</span>
                        <span>
                          {isSurplus ? '+' : ''}
                          {formatIDR(daySummary.net, true)}
                        </span>
                      </div>

                      {/* Small breakdown */}
                      <div className="text-[10px] text-slate-400 mt-1 flex justify-between font-mono">
                        {daySummary.income > 0 && (
                          <span className="text-emerald-600">
                            +{formatIDR(daySummary.income, true)}
                          </span>
                        )}
                        {daySummary.expense > 0 && (
                          <span className="text-rose-600">
                            -{formatIDR(daySummary.expense, true)}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-300 font-mono text-center py-2">
                      Rp 0
                    </div>
                  )}
                </div>

                {/* Bottom badge */}
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>
                    {hasActivity
                      ? `${daySummary.transactionCount} transaksi`
                      : 'Tenang'}
                  </span>
                  <span className="opacity-0 group-hover:opacity-100 text-emerald-600 font-medium transition-opacity">
                    Detail →
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Calendar Footer / Legend */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center space-x-4">
            <span className="font-semibold text-slate-700">Keterangan:</span>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
              <span>Net Surplus (Pemasukan &gt; Pengeluaran)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span>
              <span>Net Defisit (Pengeluaran &gt; Pemasukan)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-400 inline-block"></span>
              <span>Hari Hemat (No-Spend Day)</span>
            </div>
          </div>
          <span className="text-slate-400">
            Klik pada tanggal manapun untuk melihat rincian transaksi harian
          </span>
        </div>
      </div>

      {/* Day Detail Modal */}
      {selectedDaySummary && (
        <DayDetailModal
          isOpen={!!selectedDayDate}
          onClose={() => setSelectedDayDate(null)}
          daySummary={selectedDaySummary}
          onAddTransactionForDate={(date) => {
            setSelectedDayDate(null);
            onAddTransaction(date);
          }}
          onDeleteTransaction={onDeleteTransaction}
        />
      )}
    </div>
  );
};
