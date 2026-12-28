import React, { useState } from 'react';
import {
  AlertTriangle,
  Trash2,
  RotateCcw,
  Download,
  X,
  CheckCircle2,
  ShieldAlert,
  Building,
  CreditCard,
  Receipt,
  Target,
  PieChart,
} from 'lucide-react';
import { formatIDR } from '../../utils/wealthCalculations';

interface ResetDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  onWipeAllData: () => void;
  onRestoreDemoData: () => void;
  onExportJSON: () => void;
  stats: {
    totalAssetsCount: number;
    totalAssetsValue: number;
    totalLiabilitiesCount: number;
    totalLiabilitiesValue: number;
    transactionsCount: number;
    goalsCount: number;
    budgetsCount: number;
  };
}

export const ResetDataModal: React.FC<ResetDataModalProps> = ({
  isOpen,
  onClose,
  onWipeAllData,
  onRestoreDemoData,
  onExportJSON,
  stats,
}) => {
  const [confirmInput, setConfirmInput] = useState('');
  const [actionChoice, setActionChoice] = useState<'wipe' | 'restore'>('wipe');

  if (!isOpen) return null;

  const handleExecuteWipe = () => {
    onWipeAllData();
    onClose();
    setConfirmInput('');
  };

  const handleExecuteRestore = () => {
    onRestoreDemoData();
    onClose();
    setConfirmInput('');
  };

  const hasAnyData =
    stats.totalAssetsCount > 0 ||
    stats.totalLiabilitiesCount > 0 ||
    stats.transactionsCount > 0 ||
    stats.goalsCount > 0 ||
    stats.budgetsCount > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-rose-50/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Reset & Hapus Seluruh Data
              </h3>
              <p className="text-xs text-rose-700 font-medium">
                Kelola atau hapus seluruh data saat ini
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Warning Banner */}
          <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Perhatian: </span>
              Menghapus seluruh data akan mengosongkan semua portofolio aset, hutang, catatan transaksi harian, target finansial, dan anggaran bulanan dari memori browser ini (localStorage).
            </div>
          </div>

          {/* Current Data Summary Card */}
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Data yang Tersimpan Saat Ini:</span>
              <button
                type="button"
                onClick={onExportJSON}
                className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 hover:underline"
                title="Unduh file JSON sebelum dihapus"
              >
                <Download className="w-3.5 h-3.5" />
                Cadangkan (Backup JSON)
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                <div className="flex items-center gap-1.5 text-slate-500 mb-1 text-[11px]">
                  <Building className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Aset</span>
                </div>
                <span className="font-mono font-bold text-slate-900 text-sm">
                  {stats.totalAssetsCount} item
                </span>
                <span className="block text-[10px] text-slate-400 font-mono truncate">
                  {formatIDR(stats.totalAssetsValue, true)}
                </span>
              </div>

              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                <div className="flex items-center gap-1.5 text-slate-500 mb-1 text-[11px]">
                  <CreditCard className="w-3.5 h-3.5 text-rose-500" />
                  <span>Kewajiban</span>
                </div>
                <span className="font-mono font-bold text-slate-900 text-sm">
                  {stats.totalLiabilitiesCount} item
                </span>
                <span className="block text-[10px] text-slate-400 font-mono truncate">
                  {formatIDR(stats.totalLiabilitiesValue, true)}
                </span>
              </div>

              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                <div className="flex items-center gap-1.5 text-slate-500 mb-1 text-[11px]">
                  <Receipt className="w-3.5 h-3.5 text-blue-600" />
                  <span>Mutasi Transaksi</span>
                </div>
                <span className="font-mono font-bold text-slate-900 text-sm">
                  {stats.transactionsCount} catatan
                </span>
              </div>

              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                <div className="flex items-center gap-1.5 text-slate-500 mb-1 text-[11px]">
                  <Target className="w-3.5 h-3.5 text-purple-600" />
                  <span>Target Finansial</span>
                </div>
                <span className="font-mono font-bold text-slate-900 text-sm">
                  {stats.goalsCount} target
                </span>
              </div>

              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                <div className="flex items-center gap-1.5 text-slate-500 mb-1 text-[11px]">
                  <PieChart className="w-3.5 h-3.5 text-teal-600" />
                  <span>Pos Anggaran</span>
                </div>
                <span className="font-mono font-bold text-slate-900 text-sm">
                  {stats.budgetsCount} pos
                </span>
              </div>

              <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex flex-col justify-center">
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Status</span>
                <span
                  className={`text-xs font-bold ${
                    hasAnyData ? 'text-emerald-600' : 'text-slate-400'
                  }`}
                >
                  {hasAnyData ? 'Ada Data Aktif' : 'Sudah Kosong'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Mode Choice */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Pilih Tindakan Reset:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setActionChoice('wipe')}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 ${
                  actionChoice === 'wipe'
                    ? 'border-rose-500 bg-rose-50/70 ring-2 ring-rose-500/20 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      actionChoice === 'wipe'
                        ? 'border-rose-600 bg-rose-600'
                        : 'border-slate-300'
                    }`}
                  >
                    {actionChoice === 'wipe' && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </div>
                  <span className="text-xs font-bold text-slate-900">
                    Kosongkan Total (Rp 0)
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 pl-6 leading-relaxed">
                  Hapus seluruh data saat ini secara permanen. Anda dapat mulai mencatat dari awal.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActionChoice('restore')}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 ${
                  actionChoice === 'restore'
                    ? 'border-slate-900 bg-slate-50 ring-2 ring-slate-900/10 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      actionChoice === 'restore'
                        ? 'border-slate-900 bg-slate-900'
                        : 'border-slate-300'
                    }`}
                  >
                    {actionChoice === 'restore' && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </div>
                  <span className="text-xs font-bold text-slate-900">
                    Pulihkan Data Demo Awal
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 pl-6 leading-relaxed">
                  Kembalikan portofolio ke contoh data bawaan aplikasi (contoh aset, hutang & transaksi).
                </p>
              </button>
            </div>
          </div>

          {/* Typing confirmation for total wipe if data exists */}
          {actionChoice === 'wipe' && hasAnyData && (
            <div className="p-3.5 bg-rose-50/50 rounded-xl border border-rose-200/80 space-y-2">
              <label className="block text-xs font-semibold text-rose-950">
                Konfirmasi Keamanan:
              </label>
              <p className="text-[11px] text-rose-800">
                Ketik kata <span className="font-mono font-bold bg-rose-100 px-1 py-0.5 rounded text-rose-900">HAPUS</span> di bawah ini untuk memastikan:
              </p>
              <input
                type="text"
                value={confirmInput}
                onChange={(e) => setConfirmInput(e.target.value)}
                placeholder="Ketik HAPUS..."
                className="w-full px-3 py-2 text-xs font-mono font-bold tracking-wider rounded-lg border border-rose-300 focus:outline-hidden focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 bg-white text-slate-900 uppercase"
              />
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors order-2 sm:order-1"
          >
            Batal
          </button>

          {actionChoice === 'wipe' ? (
            <button
              type="button"
              disabled={hasAnyData && confirmInput.trim().toUpperCase() !== 'HAPUS'}
              onClick={handleExecuteWipe}
              className={`w-full sm:w-auto px-4 py-2 text-xs font-bold text-white rounded-lg transition-all flex items-center justify-center gap-1.5 order-1 sm:order-2 ${
                hasAnyData && confirmInput.trim().toUpperCase() !== 'HAPUS'
                  ? 'bg-rose-300 cursor-not-allowed opacity-70'
                  : 'bg-rose-600 hover:bg-rose-700 shadow-xs'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Seluruh Data</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleExecuteRestore}
              className="w-full sm:w-auto px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-all flex items-center justify-center gap-1.5 order-1 sm:order-2 shadow-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Pulihkan Data Demo</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
