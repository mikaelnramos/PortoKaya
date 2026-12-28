import React, { useState } from 'react';
import { Smartphone } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { InstallAndroidModal } from '../modals/InstallAndroidModal';

interface PWAInstallButtonProps {
  variant?: 'header' | 'menu';
  onAction?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  onAction,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        onAction?.();
        return;
      }
    }
    setIsGuideOpen(true);
  };

  if (variant === 'menu') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-50 text-emerald-900 hover:bg-emerald-100 transition-colors text-sm font-semibold cursor-pointer"
        >
          <span className="w-8 h-8 rounded-lg bg-[#0c1d18] text-emerald-400 flex items-center justify-center shrink-0">
            <Smartphone className="w-4 h-4" />
          </span>
          <div className="text-left flex-1 min-w-0">
            <div className="leading-tight">Pasang di Android</div>
            <div className="text-[11px] font-normal text-emerald-700">
              {isInstallable ? 'Instal satu ketukan ke layar utama' : 'Buka panduan instalasi HP'}
            </div>
          </div>
        </button>

        <InstallAndroidModal
          isOpen={isGuideOpen}
          onClose={() => {
            setIsGuideOpen(false);
            onAction?.();
          }}
          isInstallable={isInstallable}
          isIOS={isIOS}
          onInstall={install}
        />
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="p-2 2xl:px-2.5 2xl:py-2 text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 border border-emerald-200/90 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        title="Pasang sebagai Aplikasi Android"
        aria-label="Pasang Aplikasi Android"
      >
        <Smartphone className="w-3.5 h-3.5" />
        <span className="hidden 2xl:inline">Pasang App</span>
      </button>

      <InstallAndroidModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        isInstallable={isInstallable}
        isIOS={isIOS}
        onInstall={install}
      />
    </>
  );
};
