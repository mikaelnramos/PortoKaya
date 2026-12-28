import React from 'react';
import {
  Home,
  ShoppingCart,
  Plus,
  PieChart,
  FileText,
  Sparkles,
  Calendar,
  Building,
  CreditCard,
  Target,
  FileSpreadsheet,
  Download,
  Trash2,
  X,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

export type NavTab =
  | 'dashboard'
  | 'expenses'
  | 'assets'
  | 'liabilities'
  | 'transactions'
  | 'balancesheet'
  | 'goals'
  | 'calendar'
  | 'budget'
  | 'ai-advisor';

interface AndroidBottomNavProps {
  activeTab: NavTab;
  isMenuOpen: boolean;
  onCloseMenu: () => void;
  onSelectTab: (tab: NavTab) => void;
  onAddTransaction: () => void;
  onExportJSON: () => void;
  onOpenReset: () => void;
}

const SECONDARY_TABS: Array<{
  key: NavTab;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: 'ai-advisor', label: 'AI Finansial', desc: 'Analisis & tanya guru', icon: Sparkles },
  { key: 'calendar', label: 'Kalender', desc: 'Arus kas harian', icon: Calendar },
  { key: 'assets', label: 'Aset', desc: 'Kas, saham & properti', icon: Building },
  { key: 'liabilities', label: 'Hutang', desc: 'Pinjaman & piutang', icon: CreditCard },
  { key: 'goals', label: 'Target', desc: 'Progres tujuan', icon: Target },
  { key: 'balancesheet', label: 'Neraca', desc: 'Laporan bulanan', icon: FileSpreadsheet },
];

export const AndroidBottomNav: React.FC<AndroidBottomNavProps> = ({
  activeTab,
  isMenuOpen,
  onCloseMenu,
  onSelectTab,
  onAddTransaction,
  onExportJSON,
  onOpenReset,
}) => {
  const handleSelectFromSheet = (tab: NavTab) => {
    onSelectTab(tab);
    onCloseMenu();
  };

  return (
    <>
      {/* Bottom Navigation Bar matching user reference: Home | Pengeluaran | Golden + | Budget | Transaksi */}
      <nav
        aria-label="Navigasi seluler"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200/80 shadow-[0_-4px_20px_rgba(15,23,42,0.05)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          <button
            type="button"
            onClick={() => {
              onSelectTab('dashboard');
              onCloseMenu();
            }}
            aria-current={activeTab === 'dashboard' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 h-full text-[11px] transition-colors cursor-pointer ${
              activeTab === 'dashboard' ? 'text-slate-900 font-bold' : 'text-slate-400 font-medium'
            }`}
          >
            <Home
              className={`w-5 h-5 ${
                activeTab === 'dashboard' ? 'fill-slate-900 text-slate-900' : 'text-slate-400'
              }`}
            />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectTab('expenses');
              onCloseMenu();
            }}
            aria-current={activeTab === 'expenses' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 h-full text-[11px] transition-colors cursor-pointer ${
              activeTab === 'expenses' ? 'text-blue-600 font-bold' : 'text-slate-400 font-medium'
            }`}
          >
            <ShoppingCart
              className={`w-5 h-5 ${
                activeTab === 'expenses' ? 'text-blue-600 stroke-[2.3]' : 'text-slate-400'
              }`}
            />
            <span>Pengeluaran</span>
          </button>

          {/* Center Golden Circular + Sparkle Action (Exact Reference Motif) */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => {
                onCloseMenu();
                onAddTransaction();
              }}
              aria-label="Catat Transaksi Baru"
              className="relative w-14 h-14 -mt-6 rounded-full bg-gradient-to-br from-[#fad155] via-[#f6be37] to-[#efab1d] hover:brightness-105 active:scale-95 text-white shadow-[0_8px_20px_rgba(241,178,43,0.45)] border-4 border-white flex items-center justify-center transition-all cursor-pointer"
            >
              <Plus className="w-7 h-7 stroke-[2.6]" />
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="w-3.5 h-3.5 absolute top-2.5 right-2.5 fill-white/95"
              >
                <path d="M8 0l1.6 5.2L15 7l-5.4 1.8L8 14l-1.6-5.2L1 7l5.4-1.8L8 0z" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onSelectTab('budget');
              onCloseMenu();
            }}
            aria-current={activeTab === 'budget' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 h-full text-[11px] transition-colors cursor-pointer ${
              activeTab === 'budget' ? 'text-blue-600 font-bold' : 'text-slate-400 font-medium'
            }`}
          >
            <PieChart
              className={`w-5 h-5 ${
                activeTab === 'budget' ? 'text-blue-600 stroke-[2.3]' : 'text-slate-400'
              }`}
            />
            <span>Budget</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectTab('transactions');
              onCloseMenu();
            }}
            aria-current={activeTab === 'transactions' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 h-full text-[11px] transition-colors cursor-pointer ${
              activeTab === 'transactions' ? 'text-blue-600 font-bold' : 'text-slate-400 font-medium'
            }`}
          >
            <FileText
              className={`w-5 h-5 ${
                activeTab === 'transactions' ? 'text-blue-600 stroke-[2.3]' : 'text-slate-400'
              }`}
            />
            <span>Transaksi</span>
          </button>
        </div>
      </nav>

      {/* Bottom Sheet Drawer for Secondary Modules & App Actions */}
      {isMenuOpen && (
        <div
          className="no-print md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Menu aplikasi PortoKaya"
          onClick={onCloseMenu}
        >
          <div
            className="bg-white rounded-t-3xl border-t border-slate-200/80 shadow-2xl px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] max-h-[82vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto mb-3" aria-hidden="true" />

            <div className="flex items-center justify-between px-1 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Semua Menu</h2>
                <p className="text-xs text-slate-500">Kelola aset, hutang, analisis &amp; data</p>
              </div>
              <button
                type="button"
                onClick={onCloseMenu}
                aria-label="Tutup menu"
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-4">
              {SECONDARY_TABS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSelectFromSheet(item.key)}
                    className={`flex items-start gap-2.5 p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-blue-50/80 border-blue-200 text-blue-950'
                        : 'bg-slate-50/70 border-slate-200/70 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isActive ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200/80'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold leading-tight">{item.label}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">{item.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5 pt-3 border-t border-slate-100">
              <PWAInstallButton variant="menu" onAction={onCloseMenu} />

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onExportJSON();
                    onCloseMenu();
                  }}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Backup JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenReset();
                    onCloseMenu();
                  }}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-rose-200/80 bg-rose-50/50 text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset Data</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
