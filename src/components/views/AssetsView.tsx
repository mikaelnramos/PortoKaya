import React, { useState } from 'react';
import { Asset, AssetCategory, AssetType } from '../../types/wealth';
import { getAssetCategoryLabel } from '../../utils/wealthCalculations';
import { usePrivacy } from '../../utils/PrivacyContext';
import { getAssetCoverImage } from '../../utils/wealthImages';
import { EditorialImage } from '../ui/EditorialImage';
import {
  Plus,
  TrendingUp,
  Building2,
  Coins,
  Search,
  Trash2,
  Sparkles,
  MapPin,
  Calendar,
  Pencil,
} from 'lucide-react';

interface AssetsViewProps {
  assets: Asset[];
  onAddAssetClick: () => void;
  onEditAsset?: (asset: Asset) => void;
  onRevaluateClick: (asset: Asset) => void;
  onDeleteAsset: (assetId: string) => void;
}

export const AssetsView: React.FC<AssetsViewProps> = ({
  assets,
  onAddAssetClick,
  onEditAsset,
  onRevaluateClick,
  onDeleteAsset,
}) => {
  const { displayIDR } = usePrivacy();
  const [filterType, setFilterType] = useState<'all' | 'financial' | 'property'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredAssets = assets.filter((asset) => {
    const matchesType =
      filterType === 'all' ? true : asset.type === filterType;
    const matchesSearch =
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.institutionOrLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (asset.notes && asset.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesType && matchesSearch;
  });

  const totalCurrentValue = filteredAssets.reduce((sum, a) => sum + a.currentValue, 0);
  const totalAcquisitionCost = filteredAssets.reduce((sum, a) => sum + (a.acquisitionCost || a.currentValue), 0);
  const totalGain = totalCurrentValue - totalAcquisitionCost;
  const totalGainPercent = totalAcquisitionCost > 0 ? (totalGain / totalAcquisitionCost) * 100 : 0;
  const totalMonthlyYield = filteredAssets.reduce((sum, a) => sum + (a.monthlyIncomeYield || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top Controls & Metrics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Portofolio Seluruh Aset
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar lengkap aset keuangan (kas, saham, obligasi, emas) dan aset properti riil
          </p>
        </div>

        <button
          type="button"
          onClick={onAddAssetClick}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Tambah Aset Baru
        </button>
      </div>

      {/* Unified Hairline KPI Strip */}
      <div className="bg-white rounded-2xl border border-slate-200/75 p-5 grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div>
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Total Nilai Pasar Aset</span>
          <span className="text-xl font-extrabold text-slate-900 font-mono tabular-nums block mt-1">
            {displayIDR(totalCurrentValue)}
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            {filteredAssets.length} aset dalam kategori ini
          </span>
        </div>

        <div className="sm:border-l sm:border-slate-100 sm:pl-6">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Akumulasi Capital Gain</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span
              className={`text-xl font-extrabold font-mono tabular-nums ${
                totalGain >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {totalGain >= 0 ? '+' : ''}
              {displayIDR(totalGain, true)}
            </span>
            <span
              className={`text-xs font-semibold font-mono tabular-nums ${
                totalGain >= 0 ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              ({totalGain >= 0 ? '+' : ''}
              {totalGainPercent.toFixed(1)}%)
            </span>
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Dibandingkan modal perolehan awal
          </span>
        </div>

        <div className="sm:border-l sm:border-slate-100 sm:pl-6">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Hasil Pasif Bulanan</span>
          <span className="text-xl font-extrabold text-slate-900 font-mono tabular-nums block mt-1">
            {displayIDR(totalMonthlyYield)}
            <span className="text-xs font-sans font-normal text-slate-400"> / bln</span>
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Sewa properti, dividen &amp; kupon SBN
          </span>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        {/* Interactive Segmented Filter */}
        <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg text-xs font-medium self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              filterType === 'all'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua Aset ({assets.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterType('financial')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              filterType === 'financial'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Aset Keuangan ({assets.filter((a) => a.type === 'financial').length})
          </button>
          <button
            type="button"
            onClick={() => setFilterType('property')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              filterType === 'property'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Properti & Riil ({assets.filter((a) => a.type === 'property').length})
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari aset atau lokasi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900 bg-white"
          />
        </div>
      </div>

      {/* Asset Grid / Cards */}
      {filteredAssets.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h4 className="text-sm font-semibold text-slate-800">Tidak ada aset ditemukan</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Coba sesuaikan kata kunci pencarian atau daftarkan aset baru Anda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAssets.map((asset) => {
            const gain = asset.currentValue - (asset.acquisitionCost || asset.currentValue);
            const gainPercent =
              asset.acquisitionCost > 0 ? (gain / asset.acquisitionCost) * 100 : 0;
            const isProperty = asset.type === 'property';
            const cover = getAssetCoverImage(asset.category);

            return (
              <div
                key={asset.id}
                className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Editorial Category Cover Image */}
                  <div className="relative h-32 w-full overflow-hidden bg-slate-900">
                    <EditorialImage
                      src={cover.src}
                      alt={cover.alt}
                      fallbackClass={cover.fallbackClass}
                      fallbackContent={
                        isProperty ? (
                          <Building2 className="w-8 h-8 text-emerald-300/60" />
                        ) : (
                          <Coins className="w-8 h-8 text-emerald-300/60" />
                        )
                      }
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-slate-950/25"
                    />
                    <div className="absolute inset-x-3.5 bottom-2.5 flex items-center justify-between gap-2 text-white">
                      <span className="text-[11px] font-semibold tracking-wide truncate">
                        {getAssetCategoryLabel(asset.category)}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {onEditAsset && (
                          <button
                            type="button"
                            onClick={() => onEditAsset(asset)}
                            title="Edit Aset"
                            aria-label={`Edit ${asset.name}`}
                            className="p-1.5 text-white/85 hover:text-blue-200 rounded-lg bg-slate-950/35 hover:bg-slate-950/60 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onRevaluateClick(asset)}
                          title="Revaluasi Nilai Pasar"
                          aria-label={`Revaluasi ${asset.name}`}
                          className="p-1.5 text-white/85 hover:text-emerald-300 rounded-lg bg-slate-950/35 hover:bg-slate-950/60 transition-colors cursor-pointer"
                        >
                          <TrendingUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteAsset(asset.id)}
                          title="Hapus Aset"
                          aria-label={`Hapus ${asset.name}`}
                          className="p-1.5 text-white/85 hover:text-rose-300 rounded-lg bg-slate-950/35 hover:bg-slate-950/60 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pb-0">
                    {/* Asset Title */}
                    <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                      {asset.name}
                    </h3>

                  {/* Location or Custodian */}
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1 truncate">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{asset.institutionOrLocation}</span>
                  </div>

                  {/* Financial Metrics */}
                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                    <div>
                      <span className="text-[11px] text-slate-400 block">Nilai Pasar Saat Ini</span>
                      <span className="text-lg font-extrabold text-slate-900 font-mono tabular-nums">
                        {displayIDR(asset.currentValue)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Modal Awal</span>
                        <span className="font-mono tabular-nums text-slate-700 font-semibold">
                          {displayIDR(asset.acquisitionCost || asset.currentValue, true)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Capital Gain</span>
                        <span
                          className={`font-mono tabular-nums font-bold ${
                            gain >= 0 ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {gain >= 0 ? '+' : ''}
                          {gainPercent.toFixed(1)}%
                        </span>
                      </div>
                    </div>

                    {asset.monthlyIncomeYield && asset.monthlyIncomeYield > 0 && (
                      <div className="p-2 bg-indigo-50/70 rounded-md text-[11px] text-indigo-900 flex items-center justify-between">
                        <span>Hasil Sewa / Dividen:</span>
                        <span className="font-mono font-bold">
                          +{displayIDR(asset.monthlyIncomeYield)}/bln
                        </span>
                      </div>
                    )}
                  </div>
                  </div>
                </div>

                {/* Footer notes & Revaluate trigger button */}
                <div className="mx-5 mt-4 mb-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <Calendar className="w-3 h-3" />
                    <span>Perolehan: {asset.acquisitionDate}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRevaluateClick(asset)}
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    Revaluasi
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
