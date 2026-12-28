import React from 'react';
import {
  X,
  Download,
  Smartphone,
  Share,
  MoreVertical,
  PlusSquare,
  CheckCircle2,
  WifiOff,
  Zap,
} from 'lucide-react';

interface InstallAndroidModalProps {
  isOpen: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isIOS: boolean;
  onInstall: () => Promise<boolean>;
}

export const InstallAndroidModal: React.FC<InstallAndroidModalProps> = ({
  isOpen,
  onClose,
  isInstallable,
  isIOS,
  onInstall,
}) => {
  if (!isOpen) return null;

  const handleDirectInstall = async () => {
    const accepted = await onInstall();
    if (accepted) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-android-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header band */}
        <div className="relative bg-[#0c1d18] text-white px-6 pt-6 pb-5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan instalasi"
            className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3.5">
            <img
              src="/pwa-192x192.png"
              alt="Ikon aplikasi PortoKaya"
              className="w-12 h-12 rounded-xl shadow-md border border-emerald-400/20 shrink-0"
            />
            <div>
              <h2 id="install-android-title" className="text-base font-bold tracking-tight text-white">
                Pasang PortoKaya di HP
              </h2>
              <p className="text-xs text-emerald-300/90 mt-0.5">
                Berjalan layar penuh seperti aplikasi native Android
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/10 text-[11px] text-slate-200">
            <div className="flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Layar Penuh</span>
            </div>
            <div className="flex items-center gap-1.5">
              <WifiOff className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Bisa Offline</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Ikon Beranda</span>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {isInstallable ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-600 leading-relaxed">
                Perangkat Anda mendukung instalasi langsung. Klik tombol di bawah untuk menambahkan PortoKaya ke layar utama Android.
              </p>
              <button
                type="button"
                onClick={handleDirectInstall}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Instal Aplikasi Sekarang</span>
              </button>
            </div>
          ) : isIOS ? (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Cara Instal di iPhone / iPad (Safari)
              </p>
              <ol className="space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Ketuk ikon <strong className="inline-flex items-center gap-1 text-slate-900"><Share className="w-3.5 h-3.5" /> Bagikan</strong> di toolbar Safari.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    Gulir lalu pilih <strong className="inline-flex items-center gap-1 text-slate-900"><PlusSquare className="w-3.5 h-3.5" /> Tambahkan ke Layar Utama</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>Ketuk <strong className="text-slate-900">Tambah</strong> di pojok kanan atas.</span>
                </li>
              </ol>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Cara Instal di Android (Chrome)
              </p>
              <ol className="space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>Buka tautan aplikasi ini di <strong className="text-slate-900">Google Chrome</strong> pada HP Android Anda.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    Ketuk menu titik tiga <strong className="inline-flex items-center gap-0.5 text-slate-900"><MoreVertical className="w-3.5 h-3.5" /></strong> di pojok kanan atas browser.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    Pilih <strong className="text-slate-900">Instal aplikasi</strong> atau <strong className="text-slate-900">Tambahkan ke layar utama</strong>, lalu konfirmasi.
                  </span>
                </li>
              </ol>
            </div>
          )}

          {/* Optional note about APK packaging */}
          <div className="pt-4 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-500 leading-relaxed">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Semua data tetap tersimpan lokal di perangkat Anda. Butuh file <strong className="text-slate-700">.apk</strong> terpisah? Setelah aplikasi di-publish, URL-nya siap dikemas lewat <strong className="text-slate-700">PWABuilder</strong> (Android TWA).
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
};
