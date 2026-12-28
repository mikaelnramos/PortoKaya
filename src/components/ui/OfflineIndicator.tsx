import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 left-4 right-4 md:right-auto z-50 flex items-center gap-2.5 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-medium shadow-lg border border-slate-700/80"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span>Mode Offline — Data tersimpan lokal tetap bisa diakses.</span>
    </div>
  );
};
