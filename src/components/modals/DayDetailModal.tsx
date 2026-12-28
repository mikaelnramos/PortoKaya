import React from 'react';
import { DailyCashflowSummary, Transaction } from '../../types/wealth';
import { formatIDR } from '../../utils/wealthCalculations';
import { X, Calendar, ArrowDownLeft, ArrowUpRight, Plus, Trash2, Award } from 'lucide-react';

interface DayDetailModalProps {
  daySummary: DailyCashflowSummary | null;
  isOpen: boolean;
  onClose: () => void;
  onAddTransactionForDate: (dateStr: string) => void;
  onDeleteTransaction: (id: string) => void;
}

export const DayDetailModal: React.FC<DayDetailModalProps> = ({
  daySummary,
  isOpen,
  onClose,
  onAddTransactionForDate,
  onDeleteTransaction,
}) => {
  if (!isOpen || !daySummary) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-800">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Rincian Arus Kas Harian
              </h3>
              <p className="text-xs font-mono text-slate-500 mt-0.5">
                Tanggal {daySummary.date}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Daily Net Cashflow Summary Box */}
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block font-medium">Pemasukan</span>
              <span className="font-mono font-bold text-emerald-600 tabular-nums">
                +{formatIDR(daySummary.income, true)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-medium">Pengeluaran</span>
              <span className="font-mono font-bold text-rose-600 tabular-nums">
                -{formatIDR(daySummary.expense, true)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-medium">Net Cashflow</span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  daySummary.net >= 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {daySummary.net >= 0 ? '+' : ''}
                {formatIDR(daySummary.net, true)}
              </span>
            </div>
          </div>

          {/* Transactions on this date */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700">
                Mutasi Hari Ini ({daySummary.transactions.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAddTransactionForDate(daySummary.date);
                }}
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah di Tgl Ini
              </button>
            </div>

            {daySummary.transactions.length === 0 ? (
              <div className="p-6 text-center rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500">
                <Award className="w-8 h-8 text-amber-500 mx-auto mb-1.5" />
                <p className="font-semibold text-slate-800">Hari Bebas Pengeluaran (No-Spend Day)</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Tidak ada pengeluaran yang tercatat pada tanggal ini.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto">
                {daySummary.transactions.map((t) => (
                  <div key={t.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`p-1.5 rounded-lg shrink-0 ${
                          t.type === 'income'
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-rose-50 text-rose-600'
                        }`}
                      >
                        {t.type === 'income' ? (
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="font-bold text-slate-900 block truncate">
                          {t.description}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {t.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          t.type === 'income' ? 'text-emerald-600' : 'text-slate-900'
                        }`}
                      >
                        {t.type === 'income' ? '+' : '-'} {formatIDR(t.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteTransaction(t.id)}
                        className="p-1 text-slate-300 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
