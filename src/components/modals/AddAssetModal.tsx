import React, { useState, useEffect } from 'react';
import { Asset, AssetCategory, AssetType } from '../../types/wealth';
import { X, Check } from 'lucide-react';

interface AddAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (asset: Asset) => void;
  onUpdate?: (asset: Asset) => void;
  editingAsset?: Asset | null;
}

export const AddAssetModal: React.FC<AddAssetModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onUpdate,
  editingAsset = null,
}) => {
  const isEditing = Boolean(editingAsset);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<AssetCategory>('real_estate');
  const [currentValue, setCurrentValue] = useState('');
  const [acquisitionCost, setAcquisitionCost] = useState('');
  const [acquisitionDate, setAcquisitionDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [institutionOrLocation, setInstitutionOrLocation] = useState('');
  const [monthlyIncomeYield, setMonthlyIncomeYield] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingAsset) {
      setName(editingAsset.name);
      setCategory(editingAsset.category);
      setCurrentValue(Math.round(editingAsset.currentValue).toLocaleString('id-ID'));
      setAcquisitionCost(
        Math.round(editingAsset.acquisitionCost || editingAsset.currentValue).toLocaleString('id-ID')
      );
      setAcquisitionDate(editingAsset.acquisitionDate || new Date().toISOString().split('T')[0]);
      setInstitutionOrLocation(editingAsset.institutionOrLocation || '');
      setMonthlyIncomeYield(
        editingAsset.monthlyIncomeYield
          ? Math.round(editingAsset.monthlyIncomeYield).toLocaleString('id-ID')
          : ''
      );
      setNotes(editingAsset.notes || '');
    } else {
      setName('');
      setCategory('real_estate');
      setCurrentValue('');
      setAcquisitionCost('');
      setAcquisitionDate(new Date().toISOString().split('T')[0]);
      setInstitutionOrLocation('');
      setMonthlyIncomeYield('');
      setNotes('');
    }
  }, [isOpen, editingAsset]);

  if (!isOpen) return null;

  const isPropertyCategory = category === 'real_estate' || category === 'vehicles_tangible';
  const assetType: AssetType = isPropertyCategory ? 'property' : 'financial';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const curVal = parseFloat(currentValue.replace(/[^0-9]/g, ''));
    const acqCost = parseFloat(acquisitionCost.replace(/[^0-9]/g, '')) || curVal;
    const yieldVal = parseFloat(monthlyIncomeYield.replace(/[^0-9]/g, '')) || 0;

    if (!name.trim() || !curVal) return;

    const savedAsset: Asset = {
      id: editingAsset ? editingAsset.id : `asset-${Date.now()}`,
      name: name.trim(),
      category,
      type: assetType,
      currentValue: curVal,
      acquisitionCost: acqCost,
      acquisitionDate,
      institutionOrLocation: institutionOrLocation.trim() || 'Pribadi',
      monthlyIncomeYield: yieldVal > 0 ? yieldVal : undefined,
      notes: notes.trim() || undefined,
      updatedAt: new Date().toISOString().split('T')[0],
    };

    if (editingAsset && onUpdate) {
      onUpdate(savedAsset);
    } else {
      onSave(savedAsset);
    }
    onClose();
    // Reset form
    setName('');
    setCurrentValue('');
    setAcquisitionCost('');
    setInstitutionOrLocation('');
    setMonthlyIncomeYield('');
    setNotes('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              {isEditing ? 'Edit Data Aset' : 'Tambah Aset Baru'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEditing
                ? 'Perbarui nama, nilai pasar, modal awal, atau catatan aset Anda'
                : 'Daftarkan aset keuangan atau aset properti riil ke dalam portofolio'}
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
              Kategori Aset <span className="text-rose-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as AssetCategory)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
            >
              <optgroup label="Aset Properti & Riil">
                <option value="real_estate">Properti (Rumah, Apartemen, Tanah, Ruko)</option>
                <option value="vehicles_tangible">Kendaraan & Aset Fisik Bernilai</option>
              </optgroup>
              <optgroup label="Aset Keuangan">
                <option value="cash_equivalents">Kas & Tabungan Bank (Deposito/Giro)</option>
                <option value="capital_market">Investasi Pasar Modal (Saham, SBN, Reksadana)</option>
                <option value="crypto_gold">Logam Mulia (Emas Antam) & Kripto</option>
                <option value="pension_insurance">Dana Pensiun (DPLK) & Nilai Tunai Asuransi</option>
              </optgroup>
            </select>
          </div>

          {/* Asset Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Aset <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Rumah Tinggal BSD / Saham BBCA / Emas Antam 25g"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
            />
          </div>

          {/* Current Value & Acquisition Cost */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nilai Pasar Saat Ini <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">Rp</span>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 1.500.000.000"
                  value={currentValue}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setCurrentValue(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                  }}
                  className="w-full pl-9 pr-3 py-2 text-sm font-mono font-semibold rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Modal / Harga Perolehan
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">Rp</span>
                <input
                  type="text"
                  placeholder="Harga saat beli"
                  value={acquisitionCost}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setAcquisitionCost(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                  }}
                  className="w-full pl-9 pr-3 py-2 text-sm font-mono rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Location / Institution & Yield */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lokasi / Lembaga Kustodian
              </label>
              <input
                type="text"
                placeholder="Contoh: BSD City / Stockbit / Bank Mandiri"
                value={institutionOrLocation}
                onChange={(e) => setInstitutionOrLocation(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hasil Sewa / Dividen Bulanan (Jika Ada)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">Rp</span>
                <input
                  type="text"
                  placeholder="Contoh: 3.500.000 / bln"
                  value={monthlyIncomeYield}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setMonthlyIncomeYield(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                  }}
                  className="w-full pl-9 pr-3 py-2 text-sm font-mono rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Acquisition Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tanggal Perolehan Aset
            </label>
            <input
              type="date"
              value={acquisitionDate}
              onChange={(e) => setAcquisitionDate(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Catatan / Spesifikasi Detail
            </label>
            <textarea
              rows={2}
              placeholder="Contoh: Sertifikat SHM, Luas Tanah 140m2, unit tersewa hingga Des 2026..."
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
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {isEditing ? 'Simpan Perubahan' : 'Daftarkan Aset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
