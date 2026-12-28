import React, { useState } from 'react';
import { FinancialGoal, GoalCategory, Asset, Liability } from '../../types/wealth';
import { X, Check, Target } from 'lucide-react';

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (goal: FinancialGoal) => void;
  assets: Asset[];
  liabilities: Liability[];
}

export const AddGoalModal: React.FC<AddGoalModalProps> = ({
  isOpen,
  onClose,
  onSave,
  assets,
  liabilities,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GoalCategory>('savings');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [deadlineDate, setDeadlineDate] = useState(() => {
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    return nextYear.toISOString().split('T')[0];
  });
  const [linkedAssetId, setLinkedAssetId] = useState('');
  const [linkedLiabilityId, setLinkedLiabilityId] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetVal = parseFloat(targetAmount.replace(/[^0-9]/g, ''));
    const currentVal = parseFloat(currentAmount.replace(/[^0-9]/g, '')) || 0;

    if (!title.trim() || !targetVal) return;

    const newGoal: FinancialGoal = {
      id: `goal-${Date.now()}`,
      title: title.trim(),
      category,
      targetAmount: targetVal,
      currentAmount: currentVal,
      deadlineDate,
      linkedAssetId: linkedAssetId || undefined,
      linkedLiabilityId: linkedLiabilityId || undefined,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString().split('T')[0],
    };

    onSave(newGoal);
    onClose();

    // Reset form
    setTitle('');
    setTargetAmount('');
    setCurrentAmount('');
    setLinkedAssetId('');
    setLinkedLiabilityId('');
    setNotes('');
  };

  // If user selects an asset to link, auto-populate initial currentAmount
  const handleAssetLinkChange = (assetId: string) => {
    setLinkedAssetId(assetId);
    if (assetId) {
      const found = assets.find((a) => a.id === assetId);
      if (found && !currentAmount) {
        setCurrentAmount(found.currentValue.toLocaleString('id-ID'));
      }
    }
  };

  // If user selects a liability to link, auto-populate target with original amount and current with paid amount
  const handleLiabilityLinkChange = (liabId: string) => {
    setLinkedLiabilityId(liabId);
    if (liabId) {
      const found = liabilities.find((l) => l.id === liabId);
      if (found) {
        const orig = found.originalAmount || found.currentBalance;
        const paid = Math.max(0, orig - found.currentBalance);
        if (!targetAmount) setTargetAmount(orig.toLocaleString('id-ID'));
        if (!currentAmount) setCurrentAmount(paid.toLocaleString('id-ID'));
        if (!title) setTitle(`Pelunasan ${found.name}`);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                Tetapkan Target Keuangan
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Target tabungan, akumulasi investasi, atau pelunasan hutang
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Category Toggle */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Jenis Target <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-lg text-xs font-medium">
              {[
                { key: 'savings', label: 'Tabungan' },
                { key: 'debt_payoff', label: 'Lunas Hutang' },
                { key: 'investment', label: 'Investasi' },
                { key: 'property', label: 'Properti' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setCategory(item.key as GoalCategory);
                    if (item.key === 'debt_payoff') {
                      setLinkedAssetId('');
                    } else {
                      setLinkedLiabilityId('');
                    }
                  }}
                  className={`py-1.5 px-2 rounded-md transition-all text-center whitespace-nowrap truncate ${
                    category === item.key
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Goal Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Target Keuangan <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder={
                category === 'debt_payoff'
                  ? 'Contoh: Pelunasan Dipercepat KPR BSD'
                  : 'Contoh: Dana Darurat 12 Bulan / Dana Pendidikan Anak'
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
            />
          </div>

          {/* Target Amount & Initial Amount */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Nominal <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">Rp</span>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 150.000.000"
                  value={targetAmount}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setTargetAmount(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                  }}
                  className="w-full pl-9 pr-3 py-2 text-sm font-mono font-semibold rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {category === 'debt_payoff' ? 'Pokok Terbayar Saat Ini' : 'Terkumpul Saat Ini'}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">Rp</span>
                <input
                  type="text"
                  placeholder="Saldo terkumpul awal"
                  value={currentAmount}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setCurrentAmount(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                  }}
                  className="w-full pl-9 pr-3 py-2 text-sm font-mono rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Deadline Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Target Tanggal Pencapaian <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              required
              value={deadlineDate}
              onChange={(e) => setDeadlineDate(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
            />
          </div>

          {/* Linked Asset / Liability (Optional) */}
          {category === 'debt_payoff' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tautkan ke Pinjaman / Hutang (Opsional)
              </label>
              <select
                value={linkedLiabilityId}
                onChange={(e) => handleLiabilityLinkChange(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
              >
                <option value="">-- Tanpa Tautan (Input Manual) --</option>
                {liabilities.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.lender})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-400 mt-1">
                Jika ditautkan, progres pelunasan akan otomatis tersinkronisasi dengan sisa pokok hutang.
              </p>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tautkan ke Rekening Aset (Opsional)
              </label>
              <select
                value={linkedAssetId}
                onChange={(e) => handleAssetLinkChange(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
              >
                <option value="">-- Tanpa Tautan (Input Manual) --</option>
                {assets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.institutionOrLocation})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-400 mt-1">
                Jika ditautkan, saldo target akan otomatis mengikuti saldo tercatat pada aset tersebut.
              </p>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Catatan & Strategi
            </label>
            <textarea
              rows={2}
              placeholder="Contoh: Alokasi 15% dari bonus tahunan dan surplus bulanan..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
            />
          </div>

          {/* Action Buttons */}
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
              Simpan Target
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
