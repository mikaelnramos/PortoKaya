import React, { useState } from 'react';
import { MonthlyBudget } from '../../types/wealth';
import { X, Check, PieChart, Info } from 'lucide-react';

interface AddBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (budget: MonthlyBudget) => void;
  existingBudget?: MonthlyBudget | null;
  defaultMonthKey?: string;
}

const COMMON_BUDGET_CATEGORIES = [
  'Makan & Minum',
  'Transportasi & Bensin',
  'Kebutuhan Pokok & Rumah Tangga',
  'Utilitas, Listrik & Wifi',
  'Cicilan & Kewajiban Hutang',
  'Hiburan, Hobi & Liburan',
  'Kesehatan & Kebugaran',
  'Pendidikan & Pengembangan Diri',
  'Zakat, Infaq & Sedekah',
  'Belanja Pribadi & Pakaian',
  'Tabungan & Investasi Rutin',
];

export const AddBudgetModal: React.FC<AddBudgetModalProps> = ({
  isOpen,
  onClose,
  onSave,
  existingBudget,
  defaultMonthKey = '2026-03',
}) => {
  const [monthKey, setMonthKey] = useState(
    existingBudget?.monthKey || defaultMonthKey
  );
  const [category, setCategory] = useState(existingBudget?.category || '');
  const [allocatedAmount, setAllocatedAmount] = useState(
    existingBudget
      ? existingBudget.allocatedAmount.toLocaleString('id-ID')
      : ''
  );
  const [notes, setNotes] = useState(existingBudget?.notes || '');

  // Update when existingBudget or defaultMonthKey changes
  React.useEffect(() => {
    if (existingBudget) {
      setMonthKey(existingBudget.monthKey);
      setCategory(existingBudget.category);
      setAllocatedAmount(existingBudget.allocatedAmount.toLocaleString('id-ID'));
      setNotes(existingBudget.notes || '');
    } else {
      setMonthKey(defaultMonthKey);
      setCategory('');
      setAllocatedAmount('');
      setNotes('');
    }
  }, [existingBudget, defaultMonthKey, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = parseFloat(allocatedAmount.replace(/[^0-9]/g, ''));
    if (!category.trim() || !amountVal || isNaN(amountVal)) return;

    const budget: MonthlyBudget = {
      id: existingBudget?.id || `bgt-${Date.now()}`,
      monthKey,
      category: category.trim(),
      allocatedAmount: amountVal,
      notes: notes.trim() || undefined,
    };

    onSave(budget);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/10 rounded-xl backdrop-blur-xs">
              <PieChart className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <h3 className="font-bold text-lg">
                {existingBudget ? 'Ubah Rencana Anggaran' : 'Tambah Pos Anggaran Bulanan'}
              </h3>
              <p className="text-xs text-emerald-100">
                Alokasikan batasan pengeluaran sehat per kategori
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {/* Periode Bulan */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Periode Bulan
            </label>
            <input
              type="month"
              value={monthKey}
              onChange={(e) => setMonthKey(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all"
              required
            />
          </div>

          {/* Kategori Pengeluaran */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Kategori Pos Pengeluaran
            </label>
            <input
              type="text"
              placeholder="Contoh: Makan & Minum, Bensin, Utilitas..."
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all"
              required
            />
            {/* Quick Suggestions */}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {COMMON_BUDGET_CATEGORIES.slice(0, 5).map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                    category === cat
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700 font-medium'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Nominal Anggaran */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Nominal Batas Anggaran (IDR)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-sm font-semibold text-slate-400">
                Rp
              </span>
              <input
                type="text"
                placeholder="2.500.000"
                value={allocatedAmount}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, '');
                  if (!raw) {
                    setAllocatedAmount('');
                    return;
                  }
                  setAllocatedAmount(Number(raw).toLocaleString('id-ID'));
                }}
                className="w-full pl-11 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold font-mono tabular-nums text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all"
                required
              />
            </div>
          </div>

          {/* Catatan / Keterangan */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Catatan Strategi (Opsional)
            </label>
            <textarea
              rows={2}
              placeholder="Contoh: Maksimal 2x makan di luar per minggu, hemat kopi kafe"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all resize-none"
            />
          </div>

          <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl flex items-start space-x-2.5 text-xs text-emerald-800">
            <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Sistem akan secara otomatis mencocokkan transaksi pengeluaran harian Anda pada bulan terkait ke pos ini dan memperingatkan jika melebihi batas 80% atau 100%.
            </span>
          </div>

          {/* Footer Buttons */}
          <div className="pt-2 flex items-center justify-end space-x-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-xl shadow-xs flex items-center space-x-1.5 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>{existingBudget ? 'Simpan Perubahan' : 'Tetapkan Anggaran'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
