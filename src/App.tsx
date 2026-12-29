import React, { useState, useEffect, useRef } from 'react';
import { Asset, Liability, Transaction, FinancialGoal, MonthlyBudget, Receivable, RecurringBill } from './types/wealth';
import { PrivacyProvider, usePrivacy } from './utils/PrivacyContext';
import {
  INITIAL_ASSETS,
  INITIAL_LIABILITIES,
  INITIAL_TRANSACTIONS,
  INITIAL_GOALS,
  INITIAL_BUDGETS,
  HISTORICAL_NET_WORTH_SERIES,
} from './data/seedData';
import { DashboardOverviewView } from './components/views/DashboardOverviewView';
import { AssetsView } from './components/views/AssetsView';
import { LiabilitiesView } from './components/views/LiabilitiesView';
import { TransactionsView } from './components/views/TransactionsView';
import { BalanceSheetReportView } from './components/views/BalanceSheetReportView';
import { GoalsView } from './components/views/GoalsView';
import { DailyCashflowCalendarView } from './components/views/DailyCashflowCalendarView';
import { MonthlyBudgetPlanView } from './components/views/MonthlyBudgetPlanView';
import { AIFinancialAdvisorView } from './components/views/AIFinancialAdvisorView';
import { ExpensesAnalyticsView } from './components/views/ExpensesAnalyticsView';
import { AddTransactionModal } from './components/modals/AddTransactionModal';
import { AddAssetModal } from './components/modals/AddAssetModal';
import { AddLiabilityModal } from './components/modals/AddLiabilityModal';
import { RevaluateAssetModal } from './components/modals/RevaluateAssetModal';
import { AddGoalModal } from './components/modals/AddGoalModal';
import { UpdateGoalProgressModal } from './components/modals/UpdateGoalProgressModal';
import { ResetDataModal } from './components/modals/ResetDataModal';
import { PWAInstallButton } from './components/ui/PWAInstallButton';
import { OfflineIndicator } from './components/ui/OfflineIndicator';
import { AndroidBottomNav } from './components/ui/AndroidBottomNav';
import {
  LayoutDashboard,
  Building,
  CreditCard,
  Receipt,
  FileSpreadsheet,
  Target,
  Calendar,
  PieChart,
  Plus,
  RotateCcw,
  Download,
  Trash2,
  CheckCircle2,
  X,
  Sparkles,
  Eye,
  EyeOff,
  ShoppingCart,
  LayoutGrid,
  ChevronDown,
} from 'lucide-react';

type ActiveTab =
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

export default function App() {
  return (
    <PrivacyProvider>
      <AppContent />
    </PrivacyProvider>
  );
}

function AppContent() {
  const { isPrivacyMode, togglePrivacyMode } = usePrivacy();
  // Persistence with localStorage fallback to seed data
  const isWiped = typeof window !== 'undefined' && localStorage.getItem('portokaya_is_wiped') === 'true';

  const [assets, setAssets] = useState<Asset[]>(() => {
    if (isWiped) return [];
    try {
      const saved = localStorage.getItem('portokaya_assets');
      return saved ? JSON.parse(saved) : INITIAL_ASSETS;
    } catch {
      return INITIAL_ASSETS;
    }
  });

  const [liabilities, setLiabilities] = useState<Liability[]>(() => {
    if (isWiped) return [];
    try {
      const saved = localStorage.getItem('portokaya_liabilities');
      return saved ? JSON.parse(saved) : INITIAL_LIABILITIES;
    } catch {
      return INITIAL_LIABILITIES;
    }
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    if (isWiped) return [];
    try {
      const saved = localStorage.getItem('portokaya_transactions');
      return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  const [goals, setGoals] = useState<FinancialGoal[]>(() => {
    if (isWiped) return [];
    try {
      const saved = localStorage.getItem('portokaya_goals');
      return saved ? JSON.parse(saved) : INITIAL_GOALS;
    } catch {
      return INITIAL_GOALS;
    }
  });

  const [budgets, setBudgets] = useState<MonthlyBudget[]>(() => {
    if (isWiped) return [];
    try {
      const saved = localStorage.getItem('portokaya_budgets');
      return saved ? JSON.parse(saved) : INITIAL_BUDGETS;
    } catch {
      return INITIAL_BUDGETS;
    }
  });

  const [receivables, setReceivables] = useState<Receivable[]>(() => {
    if (isWiped) return [];
    try {
      const saved = localStorage.getItem('portokaya_receivables');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [recurringBills, setRecurringBills] = useState<RecurringBill[]>(() => {
    if (isWiped) return [];
    try {
      const saved = localStorage.getItem('portokaya_recurring_bills');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [focusSearchTrigger, setFocusSearchTrigger] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Modals state
  const [isAddTxModalOpen, setIsAddTxModalOpen] = useState(false);
  const [isAddAssetModalOpen, setIsAddAssetModalOpen] = useState(false);
  const [isAddLiabilityModalOpen, setIsAddLiabilityModalOpen] = useState(false);
  const [isAddGoalModalOpen, setIsAddGoalModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetNotification, setResetNotification] = useState<string | null>(null);
  const [targetTxCategory, setTargetTxCategory] = useState<string | undefined>(undefined);
  const [targetTxType, setTargetTxType] = useState<Transaction['type'] | undefined>(undefined);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [editingLiability, setEditingLiability] = useState<Liability | null>(null);
  const [goalToUpdate, setGoalToUpdate] = useState<FinancialGoal | null>(null);
  const [assetToRevaluate, setAssetToRevaluate] = useState<Asset | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle Android home-screen app shortcuts (e.g., /?action=add, /?tab=budget)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      const actionParam = params.get('action');
      const validTabs: ActiveTab[] = [
        'dashboard',
        'expenses',
        'assets',
        'liabilities',
        'transactions',
        'balancesheet',
        'goals',
        'calendar',
        'budget',
        'ai-advisor',
      ];
      if (tabParam && validTabs.includes(tabParam as ActiveTab)) {
        setActiveTab(tabParam as ActiveTab);
      }
      if (actionParam === 'add') {
        setIsAddTxModalOpen(true);
      }
      if (tabParam || actionParam) {
        window.history.replaceState({}, '', window.location.pathname);
      }
    } catch {
      // Ignore URL parsing errors
    }
  }, []);

  // Global keyboard shortcuts: N = Catat Transaksi, / = Cari Mutasi
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setIsAddTxModalOpen(true);
      } else if (e.key === '/') {
        e.preventDefault();
        setActiveTab('transactions');
        setFocusSearchTrigger((c) => c + 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleOpenAddTxWithCategory = (category?: string, txType?: Transaction['type']) => {
    setEditingTransaction(null);
    setTargetTxCategory(category);
    setTargetTxType(txType);
    setIsAddTxModalOpen(true);
  };

  // Auto-dismiss reset notification
  useEffect(() => {
    if (resetNotification) {
      const timer = setTimeout(() => {
        setResetNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [resetNotification]);

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('portokaya_assets', JSON.stringify(assets));
    } catch (e) {
      console.error(e);
    }
  }, [assets]);

  useEffect(() => {
    try {
      localStorage.setItem('portokaya_liabilities', JSON.stringify(liabilities));
    } catch (e) {
      console.error(e);
    }
  }, [liabilities]);

  useEffect(() => {
    try {
      localStorage.setItem('portokaya_transactions', JSON.stringify(transactions));
    } catch (e) {
      console.error(e);
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem('portokaya_goals', JSON.stringify(goals));
    } catch (e) {
      console.error(e);
    }
  }, [goals]);

  useEffect(() => {
    try {
      localStorage.setItem('portokaya_budgets', JSON.stringify(budgets));
    } catch (e) {
      console.error(e);
    }
  }, [budgets]);

  useEffect(() => {
    try {
      localStorage.setItem('portokaya_receivables', JSON.stringify(receivables));
    } catch (e) {
      console.error(e);
    }
  }, [receivables]);

  useEffect(() => {
    try {
      localStorage.setItem('portokaya_recurring_bills', JSON.stringify(recurringBills));
    } catch (e) {
      console.error(e);
    }
  }, [recurringBills]);

  // Handlers for Receivables (Piutang)
  const handleAddReceivable = (item: Receivable) => {
    setReceivables((prev) => [item, ...prev]);
  };

  const handleDeleteReceivable = (id: string) => {
    setReceivables((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSettleReceivable = (item: Receivable) => {
    const today = new Date().toISOString().split('T')[0];
    setReceivables((prev) =>
      prev.map((r) => (r.id === item.id ? { ...r, isSettled: true, settledDate: today } : r))
    );
    const tx: Transaction = {
      id: `tx-rec-${Date.now()}`,
      date: today,
      type: 'income',
      amount: item.amount,
      category: 'Lainnya',
      description: `Pelunasan piutang dari ${item.personName}`,
      sourceAccount: 'Rekening Utama',
    };
    setTransactions((prev) => [tx, ...prev]);
    setResetNotification(`Piutang dari ${item.personName} ditandai lunas dan dicatat sebagai pemasukan.`);
  };

  // Handlers for Recurring Bills
  const handleAddRecurringBill = (bill: RecurringBill) => {
    setRecurringBills((prev) => [bill, ...prev]);
  };

  const handleDeleteRecurringBill = (id: string) => {
    setRecurringBills((prev) => prev.filter((b) => b.id !== id));
  };

  const handleLogRecurringBill = (bill: RecurringBill) => {
    const today = new Date().toISOString().split('T')[0];
    const currentMonthKey = today.slice(0, 7);
    const tx: Transaction = {
      id: `tx-bill-${Date.now()}`,
      date: today,
      type: bill.type,
      amount: bill.amount,
      category: bill.category,
      description: bill.title,
      sourceAccount: bill.sourceAccount,
    };
    setTransactions((prev) => [tx, ...prev]);
    setRecurringBills((prev) =>
      prev.map((b) => (b.id === bill.id ? { ...b, lastLoggedMonth: currentMonthKey } : b))
    );
    setResetNotification(`Tagihan rutin "${bill.title}" berhasil dicatat ke buku mutasi.`);
  };

  // Handlers for Budgets
  const handleSaveBudget = (budget: MonthlyBudget) => {
    setBudgets((prev) => {
      const exists = prev.some((b) => b.id === budget.id);
      if (exists) {
        return prev.map((b) => (b.id === budget.id ? budget : b));
      }
      return [budget, ...prev];
    });
  };

  const handleDeleteBudget = (id: string) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id));
  };

  // Handler for 1-Click Quick Logging from Daily Engagement Widget
  const handleQuickLog = (category: string, description: string, amount: number) => {
    const today = new Date().toISOString().split('T')[0];
    const newTx: Transaction = {
      id: `tx-quick-${Date.now()}`,
      date: today,
      type: 'expense',
      amount,
      category,
      description,
      sourceAccount: 'Dompet / Kas Tunai',
    };
    setTransactions((prev) => [newTx, ...prev]);
  };

  // Handlers for Financial Goals
  const handleSaveGoal = (newGoal: FinancialGoal) => {
    setGoals((prev) => [newGoal, ...prev]);
  };

  const handleDeleteGoal = (goalId: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
  };

  const handleUpdateGoalProgress = (goalId: string, addedAmount: number, newTotalAmount?: number) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id === goalId) {
          const updatedAmount =
            newTotalAmount !== undefined ? newTotalAmount : (g.currentAmount || 0) + addedAmount;
          return { ...g, currentAmount: updatedAmount };
        }
        return g;
      })
    );

    // If goal is linked to an asset and user added a setoran, also top-up that asset and log transaction
    const targetGoal = goals.find((g) => g.id === goalId);
    if (targetGoal && addedAmount > 0) {
      if (targetGoal.linkedAssetId) {
        setAssets((prev) =>
          prev.map((a) => {
            if (a.id === targetGoal.linkedAssetId) {
              return { ...a, currentValue: a.currentValue + addedAmount };
            }
            return a;
          })
        );
      }

      if (targetGoal.linkedLiabilityId) {
        setLiabilities((prev) =>
          prev.map((l) => {
            if (l.id === targetGoal.linkedLiabilityId) {
              return { ...l, currentBalance: Math.max(0, l.currentBalance - addedAmount) };
            }
            return l;
          })
        );
      }

      // Log a transaction to reflect this contribution in cashflow / records
      const newTx: Transaction = {
        id: `tx-goal-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        type: targetGoal.category === 'debt_payoff' ? 'debt_payment' : 'asset_buy',
        amount: addedAmount,
        category: targetGoal.category === 'debt_payoff' ? 'Pelunasan Hutang' : 'Alokasi Target Tabungan',
        description: `Setoran progres target: ${targetGoal.title}`,
        assetId: targetGoal.linkedAssetId,
        liabilityId: targetGoal.linkedLiabilityId,
      };
      setTransactions((prev) => [newTx, ...prev]);
    }
  };

  // Handlers for Transactions
  const handleSaveTransaction = (tx: Transaction) => {
    setTransactions((prev) => [tx, ...prev]);

    // If transaction is debt payment, reduce liability balance accordingly
    if (tx.type === 'debt_payment' && tx.liabilityId) {
      setLiabilities((prev) =>
        prev.map((l) => {
          if (l.id === tx.liabilityId) {
            const newBal = Math.max(0, l.currentBalance - tx.amount);
            return { ...l, currentBalance: newBal };
          }
          return l;
        })
      );
    }

    // If transaction is asset buy, add to asset current value
    if (tx.type === 'asset_buy' && tx.assetId) {
      setAssets((prev) =>
        prev.map((a) => {
          if (a.id === tx.assetId) {
            return {
              ...a,
              currentValue: a.currentValue + tx.amount,
              acquisitionCost: a.acquisitionCost + tx.amount,
            };
          }
          return a;
        })
      );
    }
  };

  const handleUpdateTransaction = (updatedTx: Transaction) => {
    setTransactions((prev) => prev.map((t) => (t.id === updatedTx.id ? updatedTx : t)));
    setEditingTransaction(null);
    setResetNotification(`Transaksi "${updatedTx.description}" berhasil diperbarui.`);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  // Handlers for Assets
  const handleSaveAsset = (newAsset: Asset) => {
    setAssets((prev) => [newAsset, ...prev]);
  };

  const handleUpdateAsset = (updatedAsset: Asset) => {
    setAssets((prev) => prev.map((a) => (a.id === updatedAsset.id ? updatedAsset : a)));
    setEditingAsset(null);
    setResetNotification(`Aset "${updatedAsset.name}" berhasil diperbarui.`);
  };

  const handleDeleteAsset = (id: string) => {
    setAssets((prev) => prev.filter((a) => a.id !== id));
  };

  const handleRevaluateAsset = (assetId: string, newValue: number, notes: string) => {
    setAssets((prev) =>
      prev.map((a) => {
        if (a.id === assetId) {
          const delta = newValue - a.currentValue;
          // Log a revaluation transaction automatically
          const revalTx: Transaction = {
            id: `tx-reval-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            type: 'revaluation',
            amount: Math.abs(delta),
            category: 'Revaluasi Nilai Pasar',
            description: `${notes} (${delta >= 0 ? '+' : '-'}${Math.abs(delta).toLocaleString('id-ID')})`,
            assetId: a.id,
          };
          setTransactions((currentTxs) => [revalTx, ...currentTxs]);

          return {
            ...a,
            currentValue: newValue,
            updatedAt: new Date().toISOString().split('T')[0],
            notes: notes ? `${notes} · ${a.notes || ''}` : a.notes,
          };
        }
        return a;
      })
    );
  };

  // Handlers for Liabilities
  const handleSaveLiability = (newLiability: Liability) => {
    setLiabilities((prev) => [newLiability, ...prev]);
  };

  const handleUpdateLiability = (updatedLiability: Liability) => {
    setLiabilities((prev) => prev.map((l) => (l.id === updatedLiability.id ? updatedLiability : l)));
    setEditingLiability(null);
    setResetNotification(`Kewajiban "${updatedLiability.name}" berhasil diperbarui.`);
  };

  const handleDeleteLiability = (id: string) => {
    setLiabilities((prev) => prev.filter((l) => l.id !== id));
  };

  const handlePayInstallment = (liability: Liability) => {
    // Open transaction modal pre-filled for this liability
    setIsAddTxModalOpen(true);
  };

  // Reset / Clear all data permanently (Rp 0)
  const handleWipeAllData = () => {
    setAssets([]);
    setLiabilities([]);
    setTransactions([]);
    setGoals([]);
    setBudgets([]);
    setReceivables([]);
    setRecurringBills([]);
    try {
      localStorage.setItem('portokaya_is_wiped', 'true');
      localStorage.setItem('portokaya_assets', '[]');
      localStorage.setItem('portokaya_liabilities', '[]');
      localStorage.setItem('portokaya_transactions', '[]');
      localStorage.setItem('portokaya_goals', '[]');
      localStorage.setItem('portokaya_budgets', '[]');
      localStorage.setItem('portokaya_receivables', '[]');
      localStorage.setItem('portokaya_recurring_bills', '[]');
      localStorage.removeItem('portokaya_ai_spending_analysis');
    } catch (e) {
      console.error(e);
    }
    setResetNotification('Seluruh data portofolio telah berhasil dihapus. Portofolio kini bersih (Rp 0).');
  };

  // Restore initial Seed Data
  const handleRestoreDemoData = () => {
    setAssets(INITIAL_ASSETS);
    setLiabilities(INITIAL_LIABILITIES);
    setTransactions(INITIAL_TRANSACTIONS);
    setGoals(INITIAL_GOALS);
    setBudgets(INITIAL_BUDGETS);
    try {
      localStorage.removeItem('portokaya_is_wiped');
      localStorage.setItem('portokaya_assets', JSON.stringify(INITIAL_ASSETS));
      localStorage.setItem('portokaya_liabilities', JSON.stringify(INITIAL_LIABILITIES));
      localStorage.setItem('portokaya_transactions', JSON.stringify(INITIAL_TRANSACTIONS));
      localStorage.setItem('portokaya_goals', JSON.stringify(INITIAL_GOALS));
      localStorage.setItem('portokaya_budgets', JSON.stringify(INITIAL_BUDGETS));
      localStorage.removeItem('portokaya_ai_spending_analysis');
    } catch (e) {
      console.error(e);
    }
    setResetNotification('Data contoh demo bawaan berhasil dipulihkan.');
  };

  // Export Data to JSON
  const handleExportJSON = () => {
    const dataToExport = {
      assets,
      liabilities,
      transactions,
      goals,
      budgets,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PortoKaya_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Compute dynamic historical series based on current assets & liabilities
  const currentTotalAssets = assets.reduce((s, a) => s + a.currentValue, 0);
  const currentTotalLiabilities = liabilities.reduce((s, l) => s + l.currentBalance, 0);
  const currentNetWorth = currentTotalAssets - currentTotalLiabilities;

  const dynamicHistoricalSeries = React.useMemo(() => {
    if (assets.length === 0 && liabilities.length === 0) {
      return [
        {
          monthKey: '2026-03',
          label: 'Mar 26',
          totalAssets: 0,
          totalLiabilities: 0,
          netWorth: 0,
        },
      ];
    }
    const base = [...HISTORICAL_NET_WORTH_SERIES];
    // Replace latest point with live current values
    base[base.length - 1] = {
      monthKey: '2026-03',
      label: 'Mar 26',
      totalAssets: currentTotalAssets,
      totalLiabilities: currentTotalLiabilities,
      netWorth: currentNetWorth,
    };
    return base;
  }, [assets.length, liabilities.length, currentTotalAssets, currentTotalLiabilities, currentNetWorth]);

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 flex flex-col">
      {/* Crisp White Top Navigation Header */}
      <header className="no-print bg-white/95 backdrop-blur-xs border-b border-slate-200/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 h-16">
            {/* Brand Wordmark */}
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="/"
                className="flex items-center gap-2 text-[17px] font-extrabold tracking-tight text-slate-900 whitespace-nowrap group"
              >
                <span className="w-7 h-7 rounded-lg bg-[#0d221c] text-emerald-400 flex items-center justify-center text-xs font-extrabold tracking-tighter shadow-2xs group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  PK
                </span>
                <span>
                  <span className="text-blue-600">Porto</span>Kaya
                </span>
              </a>
            </div>

            {/* Streamlined Desktop Underline Navigation (5 primary tabs + Lainnya dropdown) */}
            <nav
              aria-label="Navigasi utama"
              className="hidden md:flex items-center gap-1 h-full"
            >
              {[
                { key: 'dashboard', label: 'Home', icon: LayoutDashboard },
                { key: 'expenses', label: 'Pengeluaran', icon: ShoppingCart },
                { key: 'budget', label: 'Budget', icon: PieChart },
                { key: 'transactions', label: 'Transaksi', icon: Receipt },
                { key: 'assets', label: 'Aset', icon: Building },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.key as ActiveTab);
                      setIsMoreMenuOpen(false);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative h-full flex items-center gap-1.5 px-3 text-[13px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'text-blue-600 font-bold'
                        : 'text-slate-500 font-medium hover:text-slate-900'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive ? 'text-blue-600 stroke-[2.25]' : 'text-slate-400'
                      }`}
                    />
                    <span>{tab.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-2.5 bottom-0 h-[3px] rounded-t-full bg-blue-600"
                      />
                    )}
                  </button>
                );
              })}

              {/* Secondary Modules Dropdown */}
              {(() => {
                const secondaryTabs: Array<{
                  key: ActiveTab;
                  label: string;
                  desc: string;
                  icon: React.ElementType;
                }> = [
                  { key: 'liabilities', label: 'Hutang & Piutang', desc: 'Cicilan, KPR & tagihan', icon: CreditCard },
                  { key: 'goals', label: 'Target Keuangan', desc: 'Progres tabungan & dana', icon: Target },
                  { key: 'calendar', label: 'Kalender Kas', desc: 'Arus kas harian', icon: Calendar },
                  { key: 'ai-advisor', label: 'AI Guru Finansial', desc: 'Analisis cerdas & saran', icon: Sparkles },
                  { key: 'balancesheet', label: 'Neraca Pribadi', desc: 'Laporan aset & ekuitas', icon: FileSpreadsheet },
                ];
                const activeSecondary = secondaryTabs.find((t) => t.key === activeTab);

                return (
                  <div ref={moreMenuRef} className="relative h-full flex items-center">
                    <button
                      type="button"
                      onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                      aria-expanded={isMoreMenuOpen}
                      aria-haspopup="menu"
                      className={`relative h-full flex items-center gap-1 px-3 text-[13px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeSecondary
                          ? 'text-blue-600 font-bold'
                          : 'text-slate-500 font-medium hover:text-slate-900'
                      }`}
                    >
                      <LayoutGrid
                        className={`w-4 h-4 ${
                          activeSecondary ? 'text-blue-600 stroke-[2.25]' : 'text-slate-400'
                        }`}
                      />
                      <span>{activeSecondary ? activeSecondary.label.split(' ')[0] : 'Lainnya'}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-150 ${
                          isMoreMenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                      {activeSecondary && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-2.5 bottom-0 h-[3px] rounded-t-full bg-blue-600"
                        />
                      )}
                    </button>

                    {isMoreMenuOpen && (
                      <div
                        role="menu"
                        className="absolute top-[calc(100%-6px)] right-0 w-64 bg-white rounded-2xl border border-slate-200/90 shadow-xl p-2 z-50"
                      >
                        {secondaryTabs.map((item) => {
                          const Icon = item.icon;
                          const isSelected = activeTab === item.key;
                          return (
                            <button
                              key={item.key}
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setActiveTab(item.key);
                                setIsMoreMenuOpen(false);
                              }}
                              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-blue-50 text-blue-700'
                                  : 'text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <span
                                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </span>
                              <div className="min-w-0">
                                <span className="text-xs font-bold block truncate">{item.label}</span>
                                <span className="text-[11px] text-slate-400 block truncate">{item.desc}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
            </nav>

            {/* Right Action Cluster */}
            <div className="flex items-center gap-1.5 shrink-0">
              <PWAInstallButton variant="header" />

              <button
                type="button"
                onClick={togglePrivacyMode}
                className={`p-2 rounded-lg border transition-colors shrink-0 cursor-pointer ${
                  isPrivacyMode
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 border-slate-200/90'
                }`}
                title={isPrivacyMode ? 'Tampilkan Nominal Saldo' : 'Sembunyikan Nominal Saldo (Mode Privasi)'}
                aria-label={isPrivacyMode ? 'Tampilkan Nominal Saldo' : 'Sembunyikan Nominal Saldo'}
                aria-pressed={isPrivacyMode}
              >
                {isPrivacyMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="md:hidden p-2 rounded-lg border border-slate-200/90 bg-white text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                aria-label="Buka Menu Lainnya"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setIsResetModalOpen(true)}
                className="hidden md:flex p-2 text-xs font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50/80 border border-slate-200/90 hover:border-rose-200 rounded-lg transition-colors items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                title="Reset & Hapus Seluruh Data"
                aria-label="Reset & Hapus Seluruh Data"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setIsAddTxModalOpen(true)}
                className="hidden md:flex px-3.5 py-2 text-xs font-bold text-slate-950 bg-[#f6be37] rounded-full hover:bg-[#f0b223] active:scale-[0.98] transition-all shadow-2xs items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                title="Catat Transaksi (Tekan N)"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
                <span>Catat</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 pb-24 md:pb-8">
        {activeTab === 'dashboard' && (
          <DashboardOverviewView
            assets={assets}
            liabilities={liabilities}
            transactions={transactions}
            goals={goals}
            budgets={budgets}
            historicalSeries={dynamicHistoricalSeries}
            onNavigateTab={setActiveTab}
            onAddTransactionClick={() => setIsAddTxModalOpen(true)}
            onAddAssetClick={() => setIsAddAssetModalOpen(true)}
            onAddGoalClick={() => setIsAddGoalModalOpen(true)}
            onUpdateGoalClick={(goal) => setGoalToUpdate(goal)}
            onQuickLog={handleQuickLog}
            onAddTransactionWithCategory={handleOpenAddTxWithCategory}
          />
        )}

        {activeTab === 'expenses' && (
          <ExpensesAnalyticsView
            transactions={transactions}
            onBackHome={() => setActiveTab('dashboard')}
            onAddTransaction={(category, txType) => handleOpenAddTxWithCategory(category, txType)}
            onEditTransaction={(tx) => {
              setEditingTransaction(tx);
              setIsAddTxModalOpen(true);
            }}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}

        {activeTab === 'ai-advisor' && (
          <AIFinancialAdvisorView
            transactions={transactions}
            assets={assets}
            liabilities={liabilities}
            budgets={budgets}
            goals={goals}
            onNavigateTab={setActiveTab}
            onAddTransactionClick={() => setIsAddTxModalOpen(true)}
          />
        )}

        {activeTab === 'calendar' && (
          <DailyCashflowCalendarView
            transactions={transactions}
            onAddTransaction={(initialDate) => {
              setIsAddTxModalOpen(true);
            }}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}

        {activeTab === 'budget' && (
          <MonthlyBudgetPlanView
            budgets={budgets}
            transactions={transactions}
            onSaveBudget={handleSaveBudget}
            onDeleteBudget={handleDeleteBudget}
            onAddTransaction={(category) => {
              handleOpenAddTxWithCategory(category);
            }}
          />
        )}

        {activeTab === 'assets' && (
          <AssetsView
            assets={assets}
            onAddAssetClick={() => {
              setEditingAsset(null);
              setIsAddAssetModalOpen(true);
            }}
            onEditAsset={(asset) => {
              setEditingAsset(asset);
              setIsAddAssetModalOpen(true);
            }}
            onRevaluateClick={(asset) => setAssetToRevaluate(asset)}
            onDeleteAsset={handleDeleteAsset}
          />
        )}

        {activeTab === 'liabilities' && (
          <LiabilitiesView
            liabilities={liabilities}
            onAddLiabilityClick={() => {
              setEditingLiability(null);
              setIsAddLiabilityModalOpen(true);
            }}
            onEditLiability={(liability) => {
              setEditingLiability(liability);
              setIsAddLiabilityModalOpen(true);
            }}
            onDeleteLiability={handleDeleteLiability}
            onPayInstallmentClick={handlePayInstallment}
            receivables={receivables}
            onAddReceivable={handleAddReceivable}
            onDeleteReceivable={handleDeleteReceivable}
            onSettleReceivable={handleSettleReceivable}
          />
        )}

        {activeTab === 'goals' && (
          <GoalsView
            goals={goals}
            assets={assets}
            liabilities={liabilities}
            onAddGoalClick={() => setIsAddGoalModalOpen(true)}
            onUpdateGoalClick={(goal) => setGoalToUpdate(goal)}
            onDeleteGoal={handleDeleteGoal}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionsView
            transactions={transactions}
            onAddTransactionClick={() => {
              setEditingTransaction(null);
              setIsAddTxModalOpen(true);
            }}
            onEditTransaction={(tx) => {
              setEditingTransaction(tx);
              setIsAddTxModalOpen(true);
            }}
            onDeleteTransaction={handleDeleteTransaction}
            recurringBills={recurringBills}
            onAddRecurringBill={handleAddRecurringBill}
            onDeleteRecurringBill={handleDeleteRecurringBill}
            onLogRecurringBill={handleLogRecurringBill}
            focusSearchTrigger={focusSearchTrigger}
          />
        )}

        {activeTab === 'balancesheet' && (
          <BalanceSheetReportView
            assets={assets}
            liabilities={liabilities}
            transactions={transactions}
          />
        )}
      </main>

      {/* Footer Utility & Data Management (Desktop only; mobile accesses via bottom Menu sheet) */}
      <footer className="no-print hidden md:block bg-white/80 border-t border-slate-200/75 py-5 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            <span className="font-semibold text-slate-700">PortoKaya</span> · Dashboard Portofolio Kekayaan &amp; Neraca Pribadi
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={handleExportJSON}
              className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Backup Data (JSON)
            </button>

            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset Data
            </button>
          </div>
        </div>
      </footer>

      {/* Native-feel Android Bottom Navigation Bar (Reference Layout) */}
      <AndroidBottomNav
        activeTab={activeTab}
        isMenuOpen={isMobileMenuOpen}
        onCloseMenu={() => setIsMobileMenuOpen(false)}
        onSelectTab={setActiveTab}
        onAddTransaction={() => setIsAddTxModalOpen(true)}
        onExportJSON={handleExportJSON}
        onOpenReset={() => setIsResetModalOpen(true)}
      />

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* Floating Status Notification Toast */}
      {resetNotification && (
        <div className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 z-50 max-w-md bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center justify-between gap-3 animate-in slide-in-from-bottom-5 duration-200">
          <div className="flex items-center gap-2.5 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-medium">{resetNotification}</span>
          </div>
          <button
            type="button"
            onClick={() => setResetNotification(null)}
            className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Interactive Modals */}
      <ResetDataModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onWipeAllData={handleWipeAllData}
        onRestoreDemoData={handleRestoreDemoData}
        onExportJSON={handleExportJSON}
        stats={{
          totalAssetsCount: assets.length,
          totalAssetsValue: currentTotalAssets,
          totalLiabilitiesCount: liabilities.length,
          totalLiabilitiesValue: currentTotalLiabilities,
          transactionsCount: transactions.length,
          goalsCount: goals.length,
          budgetsCount: budgets.length,
        }}
      />

      <AddTransactionModal
        isOpen={isAddTxModalOpen}
        onClose={() => {
          setIsAddTxModalOpen(false);
          setTargetTxCategory(undefined);
          setTargetTxType(undefined);
          setEditingTransaction(null);
        }}
        onSave={handleSaveTransaction}
        onUpdate={handleUpdateTransaction}
        editingTransaction={editingTransaction}
        assets={assets}
        liabilities={liabilities}
        initialCategory={targetTxCategory}
        initialType={targetTxType || (targetTxCategory ? 'expense' : undefined)}
      />

      <AddAssetModal
        isOpen={isAddAssetModalOpen}
        onClose={() => {
          setIsAddAssetModalOpen(false);
          setEditingAsset(null);
        }}
        onSave={handleSaveAsset}
        onUpdate={handleUpdateAsset}
        editingAsset={editingAsset}
      />

      <AddLiabilityModal
        isOpen={isAddLiabilityModalOpen}
        onClose={() => {
          setIsAddLiabilityModalOpen(false);
          setEditingLiability(null);
        }}
        onSave={handleSaveLiability}
        onUpdate={handleUpdateLiability}
        editingLiability={editingLiability}
        assets={assets}
      />

      <AddGoalModal
        isOpen={isAddGoalModalOpen}
        onClose={() => setIsAddGoalModalOpen(false)}
        onSave={handleSaveGoal}
        assets={assets}
        liabilities={liabilities}
      />

      <UpdateGoalProgressModal
        goal={goalToUpdate}
        isOpen={goalToUpdate !== null}
        onClose={() => setGoalToUpdate(null)}
        onUpdate={handleUpdateGoalProgress}
      />

      <RevaluateAssetModal
        asset={assetToRevaluate}
        isOpen={assetToRevaluate !== null}
        onClose={() => setAssetToRevaluate(null)}
        onRevaluate={handleRevaluateAsset}
      />
    </div>
  );
}
