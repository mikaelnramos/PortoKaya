import React, { useState, useRef, useEffect } from 'react';
import { Transaction, TransactionType, RecurringBill } from '../../types/wealth';
import { generateTransactionsCSV } from '../../utils/savvrFeatures';
import { usePrivacy } from '../../utils/PrivacyContext';
import {
  Plus,
  Search,
  Trash2,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  TrendingUp,
  Receipt,
  Download,
  Repeat,
  CheckCircle2,
  Calendar,
  Pencil,
} from 'lucide-react';

interface TransactionsViewProps {
  transactions: Transaction[];
  onAddTransactionClick: () => void;
  onEditTransaction?: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  recurringBills: RecurringBill[];
  onAddRecurringBill: (bill: RecurringBill) => void;
  onDeleteRecurringBill: (id: string) => void;
  onLogRecurringBill: (bill: RecurringBill) => void;
  focusSearchTrigger?: number;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  onAddTransactionClick,
  onEditTransaction,
  onDeleteTransaction,
  recurringBills,
  onAddRecurringBill,
  onDeleteRecurringBill,
  onLogRecurringBill,
  focusSearchTrigger,
}) => {
  const { displayIDR } = usePrivacy();
  const [subTab, setSubTab] = useState<'ledger' | 'recurring'>('ledger');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Add recurring bill form state
  const [showAddBill, setShowAddBill] = useState(false);
  const [billTitle, setBillTitle] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billType, setBillType] = useState<TransactionType>('expense');
  const [billCategory, setBillCategory] = useState('Utilitas & Listrik');
  const [billDueDay, setBillDueDay] = useState('5');
  const [billAccount, setBillAccount] = useState('BCA Prioritas');

  const currentMonthKey = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    if (focusSearchTrigger && focusSearchTrigger > 0) {
      setSubTab('ledger');
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [focusSearchTrigger]);

  // Extract unique months from transactions
  const availableMonths = Array.from(
    new Set(transactions.map((t) => t.date.slice(0, 7)))
  ).sort().reverse();

  const filtered = transactions.filter((t) => {
    const matchesType = filterType === 'all' ? true : t.type === filterType;
    const matchesMonth = monthFilter === 'all' ? true : t.date.startsWith(monthFilter);
    const matchesSearch =
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.sourceAccount && t.sourceAccount.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesType && matchesMonth && matchesSearch;
  });

  const handleExportCSV = () => {
    const csv = generateTransactionsCSV(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PortoKaya_Mutasi_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateBill = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseInt(billAmount.replace(/[^0-9]/g, ''), 10);
    if (!billTitle.trim() || !numAmount || numAmount <= 0) return;

    const newBill: RecurringBill = {
      id: `bill-${Date.now()}`,
      title: billTitle.trim(),
      type: billType,
      amount: numAmount,
      category: billCategory.trim() || 'Utilitas & Listrik',
      dueDay: Math.max(1, Math.min(31, parseInt(billDueDay, 10) || 1)),
      sourceAccount: billAccount.trim() || undefined,
    };
    onAddRecurringBill(newBill);
    setBillTitle('');
    setBillAmount('');
    setShowAddBill(false);
  };

  const getBadgeForType = (type: TransactionType) => {
    switch (type) {
      case 'income':
        return {
          icon: <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />,
          label: 'Pemasukan',
          color: 'text-emerald-700 bg-emerald-50',
          sign: '+',
        };
      case 'expense':
        return {
          icon: <ArrowUpRight className="w-3.5 h-3.5 text-rose-600" />,
          label: 'Pengeluaran',
          color: 'text-rose-700 bg-rose-50',
          sign: '-',
        };
      case 'debt_payment':
        return {
          icon: <Receipt className="w-3.5 h-3.5 text-amber-600" />,
          label: 'Cicilan Hutang',
          color: 'text-amber-700 bg-amber-50',
          sign: '-',
        };
      case 'asset_buy':
        return {
          icon: <RefreshCw className="w-3.5 h-3.5 text-blue-600" />,
          label: 'Beli Aset',
          color: 'text-blue-700 bg-blue-50',
          sign: '-',
        };
      case 'asset_sell':
        return {
          icon: <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />,
          label: 'Jual Aset',
          color: 'text-emerald-700 bg-emerald-50',
          sign: '+',
        };
      case 'revaluation':
        return {
          icon: <TrendingUp className="w-3.5 h-3.5 text-purple-600" />,
          label: 'Revaluasi Nilai',
          color: 'text-purple-700 bg-purple-50',
          sign: 'Δ',
        };
    }
  };

  const totalRecurringMonthly = recurringBills
    .filter((b) => b.type === 'expense' || b.type === 'debt_payment')
    .reduce((sum, b) => sum + b.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Buku Transaksi &amp; Mutasi Keuangan
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Log mutasi, ekspor Excel/CSV, dan kelola tagihan rutin bulanan otomatis
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {subTab === 'ledger' && (
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 border border-slate-300 text-xs font-semibold rounded-lg transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          )}
          <button
            type="button"
            onClick={() => (subTab === 'ledger' ? onAddTransactionClick() : setShowAddBill((p) => !p))}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            {subTab === 'ledger' ? 'Catat Transaksi' : 'Tambah Tagihan Rutin'}
          </button>
        </div>
      </div>

      {/* Sub-tab Switcher */}
      <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl text-xs font-medium border border-slate-200/60">
        <button
          type="button"
          onClick={() => setSubTab('ledger')}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg transition-colors cursor-pointer ${
            subTab === 'ledger' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Receipt className="w-3.5 h-3.5" />
          <span>Buku Mutasi ({transactions.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('recurring')}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg transition-colors cursor-pointer ${
            subTab === 'recurring' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Repeat className="w-3.5 h-3.5" />
          <span>Rutin &amp; Langganan ({recurringBills.length})</span>
        </button>
      </div>

      {subTab === 'ledger' ? (
        <>
          {/* Filter and Search Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/75">
            {/* Type Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: 'all', label: 'Semua Mutasi' },
                { key: 'income', label: 'Pemasukan' },
                { key: 'expense', label: 'Pengeluaran' },
                { key: 'debt_payment', label: 'Cicilan' },
                { key: 'asset_buy', label: 'Beli Aset' },
                { key: 'revaluation', label: 'Revaluasi' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setFilterType(item.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    filterType === item.key
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Month Picker and Search Input */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <select
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 text-slate-900 bg-white"
              >
                <option value="all">Semua Periode</option>
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <div className="relative w-full sm:w-60">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Cari deskripsi... (tekan /)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 text-slate-900 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Transactions Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            {filtered.length === 0 ? (
              <div className="p-10 text-center text-slate-400 text-xs">
                Belum ada transaksi pada kriteria filter ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                      <th className="py-3 px-4">Tanggal</th>
                      <th className="py-3 px-4">Jenis &amp; Kategori</th>
                      <th className="py-3 px-4">Deskripsi</th>
                      <th className="py-3 px-4">Rekening / Sumber</th>
                      <th className="py-3 px-4 text-right">Nominal</th>
                      <th className="py-3 px-4 text-center w-12">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((t) => {
                      const badge = getBadgeForType(t.type);
                      return (
                        <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                            {t.date}
                          </td>

                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${badge.color}`}
                              >
                                {badge.icon}
                                {badge.label}
                              </span>
                              <span className="text-slate-500 font-medium">
                                · {t.category}
                              </span>
                            </div>
                          </td>

                          <td className="py-3 px-4 font-medium text-slate-800 max-w-xs truncate">
                            {t.description}
                          </td>

                          <td className="py-3 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                            {t.sourceAccount || '-'}
                          </td>

                          <td className="py-3 px-4 text-right font-mono font-bold whitespace-nowrap tabular-nums">
                            <span
                              className={
                                t.type === 'income' || t.type === 'asset_sell'
                                  ? 'text-emerald-600'
                                  : t.type === 'expense' || t.type === 'debt_payment'
                                  ? 'text-rose-600'
                                  : 'text-slate-900'
                              }
                            >
                              {badge.sign} {displayIDR(t.amount)}
                            </span>
                          </td>

                          <td className="py-3 px-4 text-center">
                            <div className="inline-flex items-center gap-0.5">
                              {onEditTransaction && (
                                <button
                                  type="button"
                                  onClick={() => onEditTransaction(t)}
                                  className="p-1 text-slate-300 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors cursor-pointer"
                                  title="Edit Transaksi"
                                  aria-label={`Edit ${t.description}`}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => onDeleteTransaction(t.id)}
                                className="p-1 text-slate-300 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Hapus Transaksi"
                                aria-label={`Hapus ${t.description}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          {/* Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs font-medium text-slate-500 block">
                Total Beban Tagihan Rutin / Bulan
              </span>
              <span className="text-xl font-extrabold text-rose-600 font-mono tabular-nums block mt-1">
                {displayIDR(totalRecurringMonthly)}
              </span>
              <span className="text-[11px] text-slate-400">
                Catat 1 klik tiap bulan tanpa ketik ulang
              </span>
            </div>
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs font-medium text-slate-500 block">
                Status Bulan Ini ({currentMonthKey})
              </span>
              <span className="text-xl font-extrabold text-emerald-600 font-mono tabular-nums block mt-1">
                {recurringBills.filter((b) => b.lastLoggedMonth === currentMonthKey).length} / {recurringBills.length}
              </span>
              <span className="text-[11px] text-slate-400">
                Tagihan sudah dicatat ke buku mutasi bulan ini
              </span>
            </div>
          </div>

          {/* Add Recurring Bill Form */}
          {showAddBill && (
            <form
              onSubmit={handleCreateBill}
              className="bg-white p-5 rounded-xl border border-emerald-200 shadow-xs space-y-4"
            >
              <h3 className="text-sm font-bold text-slate-900">Tambah Jadwal Transaksi Rutin</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nama Tagihan / Rutin</label>
                  <input
                    type="text"
                    required
                    value={billTitle}
                    onChange={(e) => setBillTitle(e.target.value)}
                    placeholder="Contoh: WiFi IndiHome"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nominal (Rp)</label>
                  <input
                    type="text"
                    required
                    value={billAmount}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/[^0-9]/g, '');
                      setBillAmount(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                    }}
                    placeholder="350.000"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Jenis</label>
                  <select
                    value={billType}
                    onChange={(e) => setBillType(e.target.value as TransactionType)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="expense">Pengeluaran</option>
                    <option value="income">Pemasukan</option>
                    <option value="debt_payment">Cicilan Hutang</option>
                    <option value="asset_buy">Investasi Rutin</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kategori</label>
                  <input
                    type="text"
                    value={billCategory}
                    onChange={(e) => setBillCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tanggal Jatuh Tempo (1-31)</label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={billDueDay}
                    onChange={(e) => setBillDueDay(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Rekening Sumber</label>
                  <input
                    type="text"
                    value={billAccount}
                    onChange={(e) => setBillAccount(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddBill(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                >
                  Simpan Jadwal
                </button>
              </div>
            </form>
          )}

          {/* Recurring Bills List */}
          {recurringBills.length === 0 ? (
            <div className="bg-white p-10 rounded-xl border border-dashed border-slate-300 text-center space-y-2">
              <Repeat className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">Belum ada jadwal tagihan rutin</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Tambahkan tagihan listrik, WiFi, langganan streaming, atau gaji bulanan untuk pencatatan 1 klik.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recurringBills.map((bill) => {
                const loggedThisMonth = bill.lastLoggedMonth === currentMonthKey;
                return (
                  <div
                    key={bill.id}
                    className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-slate-900 truncate">{bill.title}</h4>
                        {loggedThisMonth && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold shrink-0">
                            <CheckCircle2 className="w-3 h-3" />
                            Tercatat
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" />
                        <span>Tiap tgl {bill.dueDay} · {bill.category}</span>
                      </p>
                      <p className="font-mono font-extrabold text-slate-900 text-base mt-1.5 tabular-nums">
                        {displayIDR(bill.amount)}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onLogRecurringBill(bill)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                          loggedThisMonth
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        {loggedThisMonth ? 'Catat Lagi' : 'Catat Sekarang'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRecurringBill(bill.id)}
                        className="text-[11px] text-slate-400 hover:text-rose-600 flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        Hapus
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
