import React, { useState, useEffect } from 'react';
import { Asset, Liability, LiabilityCategory } from '../../types/wealth';
import { X, Check } from 'lucide-react';

interface AddLiabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (liability: Liability) => void;
  onUpdate?: (liability: Liability) => void;
  editingLiability?: Liability | null;
  assets: Asset[];
}

export const AddLiabilityModal: React.FC<AddLiabilityModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onUpdate,
  editingLiability = null,
  assets,
}) => {
  const isEditing = Boolean(editingLiability);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<LiabilityCategory>('mortgage');
  const [currentBalance, setCurrentBalance] = useState('');
  const [originalAmount, setOriginalAmount] = useState('');
  const [interestRateAnnual, setInterestRateAnnual] = useState('7.5');
  const [monthlyPayment, setMonthlyPayment] = useState('');
  const [lender, setLender] = useState('');
  const [dueDateDay, setDueDateDay] = useState('10');
  const [termMonthsRemaining, setTermMonthsRemaining] = useState('60');
  const [linkedAssetId, setLinkedAssetId] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingLiability) {
      setName(editingLiability.name);
      setCategory(editingLiability.category);
      setCurrentBalance(Math.round(editingLiability.currentBalance).toLocaleString('id-ID'));
      setOriginalAmount(
        Math.round(editingLiability.originalAmount || editingLiability.currentBalance).toLocaleString('id-ID')
      );
      setInterestRateAnnual(String(editingLiability.interestRateAnnual ?? 0));
      setMonthlyPayment(Math.round(editingLiability.monthlyPayment || 0).toLocaleString('id-ID'));
      setLender(editingLiability.lender || '');
      setDueDateDay(String(editingLiability.dueDateDay || 10));
      setTermMonthsRemaining(String(editingLiability.termMonthsRemaining || 12));
      setLinkedAssetId(editingLiability.linkedAssetId || '');
      setNotes(editingLiability.notes || '');
    } else {
      setName('');
      setCategory('mortgage');
      setCurrentBalance('');
      setOriginalAmount('');
      setInterestRateAnnual('7.5');
      setMonthlyPayment('');
      setLender('');
      setDueDateDay('10');
      setTermMonthsRemaining('60');
      setLinkedAssetId('');
      setNotes('');
    }
  }, [isOpen, editingLiability]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const balance = parseFloat(currentBalance.replace(/[^0-9]/g, ''));
    const orig = parseFloat(originalAmount.replace(/[^0-9]/g, '')) || balance;
    const payment = parseFloat(monthlyPayment.replace(/[^0-9]/g, '')) || 0;
    const rate = parseFloat(interestRateAnnual) || 0;
    const term = parseInt(termMonthsRemaining, 10) || 12;
    const dueDay = parseInt(dueDateDay, 10) || 10;

    if (!name.trim() || !balance) return;

    const savedLiability: Liability = {
      id: editingLiability ? editingLiability.id : `liab-${Date.now()}`,
      name: name.trim(),
      category,
      currentBalance: balance,
      originalAmount: orig,
      interestRateAnnual: rate,
      monthlyPayment: payment,
      lender: lender.trim() || 'Lembaga Pembiayaan',
      dueDateDay: dueDay,
      termMonthsRemaining: term,
      linkedAssetId: linkedAssetId || undefined,
      notes: notes.trim() || undefined,
      updatedAt: new Date().toISOString().split('T')[0],
    };

    if (editingLiability && onUpdate) {
      onUpdate(savedLiability);
    } else {
      onSave(savedLiability);
    }
    onClose();
    // Reset
    setName('');
    setCurrentBalance('');
    setOriginalAmount('');
    setMonthlyPayment('');
    setLender('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              {isEditing ? 'Edit Kewajiban / Hutang' : 'Tambah Kewajiban / Hutang'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEditing
                ? 'Perbarui sisa pokok, bunga, cicilan bulanan, atau jatuh tempo pinjaman'
                : 'Catat pinjaman, KPR, kredit kendaraan, atau kartu kredit'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Jenis Pinjaman / Liabilitas <span className="text-rose-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as LiabilityCategory)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
            >
              <option value="mortgage">KPR (Kredit Pemilikan Rumah / Properti)</option>
              <option value="vehicle_loan">KKB (Kredit Kendaraan Bermotor)</option>
              <option value="credit_card">Tagihan Kartu Kredit</option>
              <option value="personal_loan">KTA / Pinjaman Pribadi</option>
              <option value="business_debt">Pinjaman Usaha / Modal Kerja</option>
              <option value="other">Hutang Lainnya</option>
            </select>
          </div>

          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Pinjaman / Akun <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: KPR Rumah BSD Bank BCA"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
            />
          </div>

          {/* Balance & Original */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Sisa Pokok Hutang Saat Ini <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">Rp</span>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 450.000.000"
                  value={currentBalance}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setCurrentBalance(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                  }}
                  className="w-full pl-9 pr-3 py-2 text-sm font-mono font-semibold rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Plafon / Pinjaman Awal
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">Rp</span>
                <input
                  type="text"
                  placeholder="Jumlah awal"
                  value={originalAmount}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setOriginalAmount(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                  }}
                  className="w-full pl-9 pr-3 py-2 text-sm font-mono rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Monthly Payment & Lender */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cicilan Bulanan <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">Rp</span>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 7.500.000"
                  value={monthlyPayment}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setMonthlyPayment(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                  }}
                  className="w-full pl-9 pr-3 py-2 text-sm font-mono font-semibold rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bank / Lembaga Kreditur
              </label>
              <input
                type="text"
                placeholder="Bank BCA, Mandiri, dll."
                value={lender}
                onChange={(e) => setLender(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
              />
            </div>
          </div>

          {/* Interest & Term */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bunga (% / thn)
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="7.5"
                value={interestRateAnnual}
                onChange={(e) => setInterestRateAnnual(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Sisa Tenor (Bulan)
              </label>
              <input
                type="number"
                placeholder="60"
                value={termMonthsRemaining}
                onChange={(e) => setTermMonthsRemaining(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tgl Jatuh Tempo (Tiap Bulan)
              </label>
              <input
                type="number"
                min="1"
                max="31"
                value={dueDateDay}
                onChange={(e) => setDueDateDay(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900 font-mono"
              />
            </div>
          </div>

          {/* Linked Asset */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Aset Terkait (Opsional, Misal Rumah KPR)
            </label>
            <select
              value={linkedAssetId}
              onChange={(e) => setLinkedAssetId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
            >
              <option value="">-- Tidak Terkait Aset --</option>
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.institutionOrLocation})
                </option>
              ))}
            </select>
          </div>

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
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {isEditing ? 'Simpan Perubahan' : 'Simpan Kewajiban'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
