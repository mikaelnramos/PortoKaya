import React, { useState, useMemo } from 'react';
import { MonthlyBudget, Transaction } from '../../types/wealth';
import { calculateBudgetProgress } from '../../utils/calendarBudgetCalculations';
import { usePrivacy } from '../../utils/PrivacyContext';
import { AddBudgetModal } from '../modals/AddBudgetModal';
import { Budget503020Calculator } from './Budget503020Calculator';
import {
  PieChart,
  Plus,
  AlertTriangle,
  CheckCircle2,
  AlertOctagon,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface MonthlyBudgetPlanViewProps {
  budgets: MonthlyBudget[];
  transactions: Transaction[];
  onSaveBudget: (budget: MonthlyBudget) => void;
  onDeleteBudget: (id: string) => void;
  onAddTransaction: (category?: string) => void;
}

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export const MonthlyBudgetPlanView: React.FC<MonthlyBudgetPlanViewProps> = ({
  budgets,
  transactions,
  onSaveBudget,
  onDeleteBudget,
  onAddTransaction,
}) => {
  const { displayIDR } = usePrivacy();
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('2026-03');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<MonthlyBudget | null>(null);

  const [yearStr, monthStr] = selectedMonthKey.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);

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

  // Calculate budget metrics for the selected month
  const budgetProgress = useMemo(() => {
    return calculateBudgetProgress(budgets, transactions, selectedMonthKey);
  }, [budgets, transactions, selectedMonthKey]);

  // Handler to open edit modal
  const handleEdit = (budget: MonthlyBudget) => {
    setEditingBudget(budget);
    setIsAddModalOpen(true);
  };

  // Handler to open create modal
  const handleAddNew = () => {
    setEditingBudget(null);
    setIsAddModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Month Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Rencana Anggaran Bulanan
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kendalikan pos belanja per kategori untuk memaksimalkan tabungan &amp; investasi
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center bg-white rounded-xl p-0.5 border border-slate-200/90">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Bulan Lalu"
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 font-semibold text-slate-800 text-xs min-w-[116px] text-center">
              {MONTH_NAMES[month - 1]} {year}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Bulan Depan"
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleCurrentMonth}
            className="px-3 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200/90 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
          >
            Bulan Ini
          </button>

          <button
            type="button"
            onClick={handleAddNew}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Tambah Pos</span>
          </button>
        </div>
      </div>

      {/* 50/30/20 Calculator & Safe-to-Spend Daily Allowance */}
      <Budget503020Calculator
        selectedMonthKey={selectedMonthKey}
        transactions={transactions}
        onApplyBudgets={(items) => items.forEach((b) => onSaveBudget(b))}
      />

      {/* Overview Summary Strip */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/75 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Total Anggaran Terencana
            </span>
            <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
              {displayIDR(budgetProgress.totalAllocated)}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Target plafon {MONTH_NAMES[month - 1]} {year}
            </p>
          </div>

          <div className="md:border-l md:border-slate-100 md:pl-6">
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Realisasi Belanja
            </span>
            <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
              {displayIDR(budgetProgress.totalSpent)}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {transactions.filter((t) => t.date.startsWith(selectedMonthKey) && (t.type === 'expense' || t.type === 'debt_payment')).length} transaksi pengeluaran
            </p>
          </div>

          <div className="md:border-l md:border-slate-100 md:pl-6">
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              {budgetProgress.totalRemaining >= 0 ? 'Sisa Kuota' : 'Defisit'}
            </span>
            <p
              className={`text-2xl font-bold font-mono tabular-nums mt-1 ${
                budgetProgress.totalRemaining >= 0 ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {budgetProgress.totalRemaining >= 0 ? '' : '-'}
              {displayIDR(Math.abs(budgetProgress.totalRemaining))}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {budgetProgress.totalRemaining >= 0
                ? 'Dapat dialihkan ke tabungan'
                : 'Melebihi alokasi bulanan'}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Pemakaian Anggaran Total</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {budgetProgress.overallPercentUsed.toFixed(1)}%
            </span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                budgetProgress.overallPercentUsed > 100
                  ? 'bg-rose-500'
                  : budgetProgress.overallPercentUsed >= 80
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{
                width: `${Math.min(budgetProgress.overallPercentUsed, 100)}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Envelope Categories List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-800">
            Rincian Pos Anggaran ({budgetProgress.items.length} Pos Terdaftar)
          </h3>
          <span className="text-xs text-slate-400">
            Kategori dicocokkan otomatis dari pengeluaran harian
          </span>
        </div>

        {budgetProgress.items.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center space-y-3">
            <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto">
              <PieChart className="w-6 h-6" />
            </div>
            <h4 className="font-semibold text-slate-700">
              Belum ada pos anggaran untuk {MONTH_NAMES[month - 1]} {year}
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Buat pos anggaran pertama Anda untuk membatasi pengeluaran seperti makan, transport, atau hiburan.
            </p>
            <button
              onClick={handleAddNew}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-xl inline-flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Anggaran Sekarang</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {budgetProgress.items.map((item) => {
              const { budget, spentAmount, remainingAmount, percentUsed, status } = item;

              return (
                <div
                  key={budget.id}
                  className={`bg-white rounded-2xl p-5 border transition-all hover:shadow-sm ${
                    status === 'danger'
                      ? 'border-rose-300 ring-1 ring-rose-200'
                      : status === 'warning'
                      ? 'border-amber-300 ring-1 ring-amber-100'
                      : 'border-slate-200/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-bold text-slate-800 text-base">
                          {budget.category}
                        </h4>
                        {status === 'danger' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 space-x-1">
                            <AlertOctagon className="w-3 h-3" />
                            <span>Over Budget</span>
                          </span>
                        )}
                        {status === 'warning' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 space-x-1">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Waspada ({percentUsed.toFixed(0)}%)</span>
                          </span>
                        )}
                        {status === 'safe' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 space-x-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Aman</span>
                          </span>
                        )}
                      </div>
                      {budget.notes && (
                        <p className="text-xs text-slate-500 mt-1 italic">
                          "{budget.notes}"
                        </p>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleEdit(budget)}
                        title="Ubah Anggaran"
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteBudget(budget.id)}
                        title="Hapus Anggaran"
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5 mb-3">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Terpakai:</span>
                      <span className="font-mono font-semibold text-slate-700">
                        {percentUsed.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          status === 'danger'
                            ? 'bg-rose-500'
                            : status === 'warning'
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(percentUsed, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Financial Breakdown */}
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-400">
                        Alokasi
                      </span>
                      <p className="text-xs font-bold text-slate-800 font-mono mt-0.5">
                        {displayIDR(budget.allocatedAmount, true)}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-400">
                        Terpakai
                      </span>
                      <p className="text-xs font-bold text-slate-800 font-mono mt-0.5">
                        {displayIDR(spentAmount, true)}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-400">
                        Sisa
                      </span>
                      <p
                        className={`text-xs font-bold font-mono mt-0.5 ${
                          remainingAmount >= 0 ? 'text-teal-700' : 'text-rose-600'
                        }`}
                      >
                        {remainingAmount >= 0 ? '' : '-'}
                        {displayIDR(Math.abs(remainingAmount), true)}
                      </p>
                    </div>
                  </div>

                  {/* Quick action: Record expense for this category */}
                  <div className="mt-3 pt-2 flex items-center justify-end">
                    <button
                      onClick={() => onAddTransaction(budget.category)}
                      className="text-[11px] font-medium text-teal-600 hover:text-teal-800 flex items-center space-x-1 transition-colors"
                    >
                      <span>+ Catat Belanja {budget.category}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Helpful budgeting tips */}
      <div className="bg-gradient-to-r from-teal-50 to-emerald-50 p-4 rounded-xl border border-teal-100 flex items-start space-x-3 text-xs text-teal-900">
        <Sparkles className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold mb-0.5">Tips Anggaran 50/30/20:</p>
          <p className="text-teal-800">
            Alokasikan maksimal 50% pendapatan untuk Kebutuhan Pokok (makan, tempat tinggal, utilitas), 30% untuk Keinginan (hiburan, hobi, makan luar), dan minimal 20% untuk Tabungan, Investasi & Pelunasan Hutang.
          </p>
        </div>
      </div>

      {/* Add / Edit Budget Modal */}
      <AddBudgetModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingBudget(null);
        }}
        onSave={onSaveBudget}
        existingBudget={editingBudget}
        defaultMonthKey={selectedMonthKey}
      />
    </div>
  );
};
