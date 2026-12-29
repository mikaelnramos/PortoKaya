import React, { useState } from 'react';
import { Liability, Receivable } from '../../types/wealth';
import { usePrivacy } from '../../utils/PrivacyContext';
import {
  Plus,
  CreditCard,
  Trash2,
  Calendar,
  Banknote,
  HandCoins,
  CheckCircle2,
  User,
  Pencil,
} from 'lucide-react';

interface LiabilitiesViewProps {
  liabilities: Liability[];
  onAddLiabilityClick: () => void;
  onEditLiability?: (liability: Liability) => void;
  onDeleteLiability: (liabilityId: string) => void;
  onPayInstallmentClick: (liability: Liability) => void;
  receivables: Receivable[];
  onAddReceivable: (item: Receivable) => void;
  onDeleteReceivable: (id: string) => void;
  onSettleReceivable: (item: Receivable) => void;
}

export const LiabilitiesView: React.FC<LiabilitiesViewProps> = ({
  liabilities,
  onAddLiabilityClick,
  onEditLiability,
  onDeleteLiability,
  onPayInstallmentClick,
  receivables,
  onAddReceivable,
  onDeleteReceivable,
  onSettleReceivable,
}) => {
  const { displayIDR } = usePrivacy();
  const [subTab, setSubTab] = useState<'liabilities' | 'receivables'>('liabilities');
  const [showAddReceivable, setShowAddReceivable] = useState(false);
  const [personName, setPersonName] = useState('');
  const [recAmount, setRecAmount] = useState('');
  const [recDueDate, setRecDueDate] = useState('');
  const [recNotes, setRecNotes] = useState('');

  const totalBalance = liabilities.reduce((sum, l) => sum + l.currentBalance, 0);
  const totalOriginal = liabilities.reduce((sum, l) => sum + (l.originalAmount || l.currentBalance), 0);
  const totalPaidOff = totalOriginal - totalBalance;
  const paidOffPercent = totalOriginal > 0 ? (totalPaidOff / totalOriginal) * 100 : 0;
  const totalMonthlyCommitment = liabilities.reduce((sum, l) => sum + l.monthlyPayment, 0);

  const openReceivablesTotal = receivables
    .filter((r) => !r.isSettled)
    .reduce((sum, r) => sum + r.amount, 0);
  const settledReceivablesCount = receivables.filter((r) => r.isSettled).length;

  const handleCreateReceivable = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseInt(recAmount.replace(/[^0-9]/g, ''), 10);
    if (!personName.trim() || !numAmount || numAmount <= 0) return;

    const item: Receivable = {
      id: `rec-${Date.now()}`,
      personName: personName.trim(),
      amount: numAmount,
      lentDate: new Date().toISOString().split('T')[0],
      dueDate: recDueDate || undefined,
      notes: recNotes.trim() || undefined,
      isSettled: false,
    };
    onAddReceivable(item);
    setPersonName('');
    setRecAmount('');
    setRecDueDate('');
    setRecNotes('');
    setShowAddReceivable(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Hutang &amp; Piutang
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pantau sisa pokok pinjaman/cicilan sekaligus daftar piutang (uang yang dipinjam orang lain)
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            subTab === 'liabilities'
              ? onAddLiabilityClick()
              : setShowAddReceivable((prev) => !prev)
          }
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors self-start sm:self-auto ${
            subTab === 'liabilities'
              ? 'bg-rose-600 hover:bg-rose-700'
              : 'bg-emerald-600 hover:bg-emerald-700'
          }`}
        >
          <Plus className="w-4 h-4" />
          {subTab === 'liabilities' ? 'Tambah Pinjaman' : 'Catat Piutang'}
        </button>
      </div>

      {/* Sub-tab Switcher */}
      <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl text-xs font-medium border border-slate-200/60">
        <button
          type="button"
          onClick={() => setSubTab('liabilities')}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg transition-colors cursor-pointer ${
            subTab === 'liabilities'
              ? 'bg-white text-slate-900 shadow-2xs font-semibold'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>Hutang / Liabilitas ({liabilities.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('receivables')}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg transition-colors cursor-pointer ${
            subTab === 'receivables'
              ? 'bg-white text-slate-900 shadow-2xs font-semibold'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <HandCoins className="w-3.5 h-3.5" />
          <span>Piutang ({receivables.filter((r) => !r.isSettled).length} aktif)</span>
        </button>
      </div>

      {subTab === 'liabilities' ? (
        <>
          {/* KPI Strip */}
          <div className="bg-white rounded-2xl border border-slate-200/75 p-5 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Total Sisa Pokok Hutang</span>
              <span className="text-xl font-extrabold text-rose-600 font-mono tabular-nums block mt-1">
                {displayIDR(totalBalance)}
              </span>
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                {liabilities.length} kewajiban aktif tercatat
              </span>
            </div>

            <div className="sm:border-l sm:border-slate-100 sm:pl-6">
              <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Komitmen Cicilan / Bulan</span>
              <span className="text-xl font-extrabold text-slate-900 font-mono tabular-nums block mt-1">
                {displayIDR(totalMonthlyCommitment)}
                <span className="text-xs font-sans font-normal text-slate-400"> / bln</span>
              </span>
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                Beban kewajiban rutin arus kas
              </span>
            </div>

            <div className="sm:border-l sm:border-slate-100 sm:pl-6">
              <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Progress Pelunasan Pokok</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-xl font-extrabold text-emerald-600 font-mono tabular-nums">
                  {paidOffPercent.toFixed(1)}%
                </span>
                <span className="text-xs font-medium text-slate-500 font-mono tabular-nums">
                  ({displayIDR(totalPaidOff, true)})
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(0, paidOffPercent))}%` }}
                />
              </div>
            </div>
          </div>

          {/* List of Liabilities */}
          {liabilities.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-slate-200 shadow-xs">
              <CreditCard className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h4 className="text-sm font-semibold text-slate-800">Tidak ada kewajiban atau hutang</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Anda saat ini tidak memiliki tanggungan hutang tercatat. Klik tombol di atas jika ingin menambahkan pinjaman baru.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {liabilities.map((item) => {
                const paidAmount = (item.originalAmount || item.currentBalance) - item.currentBalance;
                const paidRatio =
                  item.originalAmount > 0 ? (paidAmount / item.originalAmount) * 100 : 0;

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                        <div className="flex items-center gap-1.5 font-medium text-slate-700">
                          <CreditCard className="w-4 h-4 text-rose-500" />
                          <span>{item.lender}</span>
                        </div>

                        <div className="flex items-center gap-0.5">
                          {onEditLiability && (
                            <button
                              type="button"
                              onClick={() => onEditLiability(item)}
                              title="Edit Kewajiban"
                              aria-label={`Edit ${item.name}`}
                              className="p-1 text-slate-400 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onDeleteLiability(item.id)}
                            title="Hapus Kewajiban"
                            aria-label={`Hapus ${item.name}`}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {item.name}
                      </h3>

                      <div className="mt-4 pt-3 border-t border-slate-100 space-y-3">
                        <div className="flex items-baseline justify-between">
                          <div>
                            <span className="text-[11px] text-slate-400 block">Sisa Pokok</span>
                            <span className="text-lg font-extrabold text-rose-600 font-mono tabular-nums">
                              {displayIDR(item.currentBalance)}
                            </span>
                          </div>

                          <div className="text-right">
                            <span className="text-[11px] text-slate-400 block">Cicilan / Bulan</span>
                            <span className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                              {displayIDR(item.monthlyPayment)}
                            </span>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1 font-mono">
                            <span>Progres Pelunasan</span>
                            <span>
                              {paidRatio.toFixed(0)}% lunas ({displayIDR(paidAmount, true)} /{' '}
                              {displayIDR(item.originalAmount, true)})
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(100, Math.max(0, paidRatio))}%` }}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-1 text-xs text-slate-600 border-t border-slate-50">
                          <div>
                            <span className="text-[10px] text-slate-400 block">Suku Bunga</span>
                            <span className="font-mono font-semibold">{item.interestRateAnnual}% p.a.</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Sisa Tenor</span>
                            <span className="font-mono font-semibold">{item.termMonthsRemaining} Bulan</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Jatuh Tempo</span>
                            <span className="font-mono font-semibold">Tgl {item.dueDateDay}</span>
                          </div>
                        </div>

                        {item.notes && (
                          <p className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-md">
                            {item.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Jatuh tempo tgl {item.dueDateDay} tiap bulan
                      </span>

                      <button
                        type="button"
                        onClick={() => onPayInstallmentClick(item)}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                      >
                        <Banknote className="w-3.5 h-3.5" />
                        Bayar Cicilan
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs font-medium text-slate-500 block">Total Piutang Belum Lunas</span>
              <span className="text-xl font-extrabold text-emerald-600 font-mono tabular-nums block mt-1">
                {displayIDR(openReceivablesTotal)}
              </span>
              <span className="text-[11px] text-slate-400">
                Uang Anda yang sedang dipinjam pihak lain
              </span>
            </div>
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs font-medium text-slate-500 block">Piutang Sudah Lunas</span>
              <span className="text-xl font-extrabold text-slate-900 font-mono tabular-nums block mt-1">
                {settledReceivablesCount} catatan
              </span>
              <span className="text-[11px] text-slate-400">
                Tandai lunas otomatis menambah transaksi pemasukan
              </span>
            </div>
          </div>

          {showAddReceivable && (
            <form
              onSubmit={handleCreateReceivable}
              className="bg-white p-5 rounded-xl border border-emerald-200 shadow-xs space-y-4"
            >
              <h3 className="text-sm font-bold text-slate-900">Catat Piutang Baru</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nama Peminjam</label>
                  <input
                    type="text"
                    required
                    value={personName}
                    onChange={(e) => setPersonName(e.target.value)}
                    placeholder="Contoh: Budi (Teman Kantor)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nominal (Rp)</label>
                  <input
                    type="text"
                    required
                    value={recAmount}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/[^0-9]/g, '');
                      setRecAmount(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                    }}
                    placeholder="500.000"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Perkiraan Jatuh Tempo (Opsional)</label>
                  <input
                    type="date"
                    value={recDueDate}
                    onChange={(e) => setRecDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Catatan</label>
                  <input
                    type="text"
                    value={recNotes}
                    onChange={(e) => setRecNotes(e.target.value)}
                    placeholder="Patungan makan, talangan tiket..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddReceivable(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                >
                  Simpan Piutang
                </button>
              </div>
            </form>
          )}

          {receivables.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300 space-y-2">
              <HandCoins className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="text-sm font-semibold text-slate-800">Belum ada catatan piutang</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Simpan siapa saja yang meminjam uang atau patungan agar tidak lupa menagih.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {receivables.map((item) => (
                <div
                  key={item.id}
                  className={`bg-white p-5 rounded-xl border shadow-xs flex flex-col justify-between gap-3 ${
                    item.isSettled ? 'border-slate-200 opacity-75' : 'border-emerald-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                          <User className="w-4 h-4 text-emerald-600" />
                          {item.personName}
                        </span>
                        {item.isSettled && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            Lunas
                          </span>
                        )}
                      </div>
                      <p className="font-mono font-extrabold text-lg text-slate-900 mt-1 tabular-nums">
                        {displayIDR(item.amount)}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Dipinjam: {item.lentDate}
                        {item.dueDate ? ` · Jatuh tempo: ${item.dueDate}` : ''}
                      </p>
                      {item.notes && (
                        <p className="text-[11px] text-slate-600 mt-1.5 bg-slate-50 p-2 rounded-lg">
                          {item.notes}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteReceivable(item.id)}
                      title="Hapus Piutang"
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {!item.isSettled && (
                    <div className="flex justify-end pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => onSettleReceivable(item)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Tandai Sudah Lunas
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
