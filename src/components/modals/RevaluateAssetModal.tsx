import React, { useState } from 'react';
import { Asset } from '../../types/wealth';
import { formatIDR } from '../../utils/wealthCalculations';
import { X, TrendingUp, Check } from 'lucide-react';

interface RevaluateAssetModalProps {
  asset: Asset | null;
  isOpen: boolean;
  onClose: () => void;
  onRevaluate: (assetId: string, newValue: number, notes: string) => void;
}

export const RevaluateAssetModal: React.FC<RevaluateAssetModalProps> = ({
  asset,
  isOpen,
  onClose,
  onRevaluate,
}) => {
  const [newValueStr, setNewValueStr] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen || !asset) return null;

  const currentVal = asset.currentValue || 0;
  const parsedNewValue = parseFloat(newValueStr.replace(/[^0-9]/g, '')) || 0;
  const delta = parsedNewValue ? parsedNewValue - currentVal : 0;
  const deltaPercent = currentVal > 0 ? (delta / currentVal) * 100 : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedNewValue || parsedNewValue <= 0) return;
    onRevaluate(
      asset.id,
      parsedNewValue,
      notes.trim() || `Penyesuaian nilai pasar terkini ${asset.name}`
    );
    onClose();
    setNewValueStr('');
    setNotes('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              Revaluasi Nilai Pasar Aset
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Sesuaikan taksiran nilai pasar properti atau portofolio terkini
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Target Asset Info */}
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/70">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Aset yang Diperbarui
            </span>
            <span className="text-sm font-bold text-slate-900 block truncate">
              {asset.name}
            </span>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200/50 text-xs text-slate-600">
              <span>Nilai Tercatat Saat Ini:</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {formatIDR(currentVal)}
              </span>
            </div>
          </div>

          {/* New Market Value Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Taksiran Nilai Pasar Baru <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">Rp</span>
              <input
                type="text"
                required
                autoFocus
                placeholder="Contoh: 2.250.000.000"
                value={newValueStr}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, '');
                  setNewValueStr(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                }}
                className="w-full pl-9 pr-3 py-2 text-sm font-mono font-semibold rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
              />
            </div>
          </div>

          {/* Delta calculation indicator */}
          {parsedNewValue > 0 && (
            <div
              className={`p-2.5 rounded-lg text-xs font-medium border flex items-center justify-between ${
                delta >= 0
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              <span>Perubahan Nilai (Capital Gain/Loss):</span>
              <span className="font-mono font-bold tabular-nums">
                {delta >= 0 ? '+' : ''}
                {formatIDR(delta)} ({delta >= 0 ? '+' : ''}
                {deltaPercent.toFixed(1)}%)
              </span>
            </div>
          )}

          {/* Reason / Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Dasar Revaluasi / Sumber Penilaian
            </label>
            <input
              type="text"
              placeholder="Contoh: Appraisal KJPP / Kenaikan NJOP PBB 2026 / Harga Pasar Rata-rata Sekitar"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
            />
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
              className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              Perbarui Nilai Pasar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
