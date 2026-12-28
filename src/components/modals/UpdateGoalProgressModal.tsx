import React, { useState } from 'react';
import { FinancialGoal } from '../../types/wealth';
import { formatIDR } from '../../utils/wealthCalculations';
import { X, Check, PiggyBank } from 'lucide-react';

interface UpdateGoalProgressModalProps {
  goal: FinancialGoal | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (goalId: string, addedAmount: number, newTotalAmount?: number) => void;
}

export const UpdateGoalProgressModal: React.FC<UpdateGoalProgressModalProps> = ({
  goal,
  isOpen,
  onClose,
  onUpdate,
}) => {
  const [mode, setMode] = useState<'add' | 'set'>('add');
  const [amountStr, setAmountStr] = useState('');

  if (!isOpen || !goal) return null;

  const currentAmount = goal.currentAmount || 0;
  const parsedInput = parseFloat(amountStr.replace(/[^0-9]/g, '')) || 0;
  const newProjectedAmount =
    mode === 'add' ? currentAmount + parsedInput : parsedInput;
  const targetAmount = goal.targetAmount;
  const projectedPercent = Math.min(100, Math.max(0, (newProjectedAmount / targetAmount) * 100));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedInput || parsedInput <= 0) return;

    if (mode === 'add') {
      onUpdate(goal.id, parsedInput, currentAmount + parsedInput);
    } else {
      onUpdate(goal.id, parsedInput - currentAmount, parsedInput);
    }

    onClose();
    setAmountStr('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <PiggyBank className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Update Progres Target
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[240px]">
                {goal.title}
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Current Target Snapshot */}
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/70 text-xs">
            <div className="flex justify-between text-slate-500 mb-1">
              <span>Target: {formatIDR(goal.targetAmount)}</span>
              <span>Saat ini: {formatIDR(currentAmount)}</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full"
                style={{ width: `${Math.min(100, (currentAmount / goal.targetAmount) * 100)}%` }}
              />
            </div>
          </div>

          {/* Mode Switch: Tambah Setoran vs Ubah Total */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg text-xs font-medium">
            <button
              type="button"
              onClick={() => setMode('add')}
              className={`py-1.5 px-2 rounded-md transition-all text-center ${
                mode === 'add'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              + Tambah Setoran Baru
            </button>
            <button
              type="button"
              onClick={() => setMode('set')}
              className={`py-1.5 px-2 rounded-md transition-all text-center ${
                mode === 'set'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Atur Saldo Total Terkumpul
            </button>
          </div>

          {/* Amount input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {mode === 'add' ? 'Nominal Setoran / Alokasi' : 'Total Terkumpul Baru'} <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">Rp</span>
              <input
                type="text"
                required
                autoFocus
                placeholder="Contoh: 10.000.000"
                value={amountStr}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, '');
                  setAmountStr(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                }}
                className="w-full pl-9 pr-3 py-2 text-sm font-mono font-semibold rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
              />
            </div>
          </div>

          {/* Preview of new progress */}
          {parsedInput > 0 && (
            <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200/80 text-xs">
              <div className="flex justify-between items-center text-emerald-900 font-semibold mb-1">
                <span>Progres Setelah Update:</span>
                <span className="font-mono">{projectedPercent.toFixed(1)}%</span>
              </div>
              <div className="text-[11px] text-emerald-800">
                Total menjadi <strong className="font-mono">{formatIDR(newProjectedAmount)}</strong> dari target{' '}
                <span className="font-mono">{formatIDR(targetAmount)}</span>.
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              Simpan Progres
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
