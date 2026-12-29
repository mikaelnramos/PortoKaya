import { Transaction } from '../types/wealth';

export type ExpenseDimension = 'category' | 'account' | 'merchant';
export type CashflowMode = 'expense' | 'income';

export const EXPENSE_CHART_PALETTE = [
  '#f1b834', // Warm Amber Gold
  '#ea5a13', // Tangerine Orange
  '#3b82f6', // Royal Sky Blue
  '#1cc9a0', // Fresh Mint Teal
  '#7b3388', // Deep Berry Purple
  '#cbb08d', // Warm Sand Taupe
  '#a7adb5', // Soft Slate Gray (Lainnya)
] as const;

export const INCOME_CHART_PALETTE = [
  '#10b981', // Fresh Emerald
  '#2563eb', // Royal Blue
  '#06b6d4', // Crisp Cyan
  '#6366f1', // Soft Indigo
  '#f59e0b', // Warm Gold
  '#14b8a6', // Teal
  '#94a3b8', // Soft Slate Gray (Lainnya)
] as const;

export interface ExpenseBreakdownItem {
  id: string;
  label: string;
  amount: number;
  percentage: number;
  color: string;
  transactionCount: number;
  transactions: Transaction[];
}

export interface MonthlyExpenseAnalytics {
  monthKey: string;
  monthLabel: string;
  dimension: ExpenseDimension;
  mode?: CashflowMode;
  totalAmount: number;
  transactionCount: number;
  items: ExpenseBreakdownItem[];
}

const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function formatMonthLabelID(monthKey: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) return monthKey;
  const year = parseInt(match[1], 10);
  const monthIdx = parseInt(match[2], 10) - 1;
  const monthName = INDONESIAN_MONTHS[monthIdx];
  if (!monthName) return monthKey;
  return `${monthName} ${year}`;
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) return monthKey;
  const year = parseInt(match[1], 10);
  const monthIdx = parseInt(match[2], 10) - 1;
  const date = new Date(year, monthIdx + deltaMonths, 1);
  const nextYear = date.getFullYear();
  const nextMonth = String(date.getMonth() + 1).padStart(2, '0');
  return `${nextYear}-${nextMonth}`;
}

export function getLatestCashflowMonth(
  transactions: Transaction[],
  mode: CashflowMode = 'expense',
  fallback = '2026-03'
): string {
  const matcher =
    mode === 'income'
      ? (tx: Transaction) => tx.type === 'income' || tx.type === 'asset_sell'
      : (tx: Transaction) => tx.type === 'expense' || tx.type === 'debt_payment';
  const months = transactions
    .filter(matcher)
    .map((tx) => tx.date.slice(0, 7))
    .filter((m) => /^\d{4}-\d{2}$/.test(m))
    .sort();
  return months.length > 0 ? months[months.length - 1] : fallback;
}

export function getLatestExpenseMonth(transactions: Transaction[], fallback = '2026-03'): string {
  return getLatestCashflowMonth(transactions, 'expense', fallback);
}

function getGroupKey(tx: Transaction, dimension: ExpenseDimension): string {
  if (dimension === 'account') {
    return (tx.sourceAccount || 'Akun Tunai / Lainnya').trim();
  }
  if (dimension === 'merchant') {
    const raw = (tx.description || tx.category || 'Transaksi Lainnya').trim();
    // Keep concise readable merchant/item name
    const short = raw.split(',')[0].trim();
    return short.length > 34 ? `${short.slice(0, 32).trim()}…` : short;
  }
  return (tx.category || 'Lainnya').trim();
}

export function aggregateCashflowByDimension(
  transactions: Transaction[],
  monthKey: string,
  dimension: ExpenseDimension,
  mode: CashflowMode = 'expense',
  maxVisibleSlices = 6
): MonthlyExpenseAnalytics {
  const palette = mode === 'income' ? INCOME_CHART_PALETTE : EXPENSE_CHART_PALETTE;
  const matchesMode =
    mode === 'income'
      ? (tx: Transaction) => tx.type === 'income' || tx.type === 'asset_sell'
      : (tx: Transaction) => tx.type === 'expense' || tx.type === 'debt_payment';

  const filtered = transactions.filter(
    (tx) => tx.date.startsWith(monthKey) && matchesMode(tx) && tx.amount > 0
  );

  const groups = new Map<string, { amount: number; transactions: Transaction[] }>();
  let totalAmount = 0;

  for (const tx of filtered) {
    const key = getGroupKey(tx, dimension);
    const existing = groups.get(key) || { amount: 0, transactions: [] };
    existing.amount += tx.amount;
    existing.transactions.push(tx);
    groups.set(key, existing);
    totalAmount += tx.amount;
  }

  const sortedEntries = Array.from(groups.entries()).sort((a, b) => b[1].amount - a[1].amount);

  let items: ExpenseBreakdownItem[] = [];

  if (sortedEntries.length > maxVisibleSlices + 1) {
    const top = sortedEntries.slice(0, maxVisibleSlices);
    const rest = sortedEntries.slice(maxVisibleSlices);
    const otherAmount = rest.reduce((s, [, g]) => s + g.amount, 0);
    const otherTxs = rest.flatMap(([, g]) => g.transactions);

    items = top.map(([label, g], idx) => ({
      id: `${mode}-${dimension}-${idx}-${label}`,
      label,
      amount: g.amount,
      percentage: totalAmount > 0 ? (g.amount / totalAmount) * 100 : 0,
      color: palette[idx % (palette.length - 1)],
      transactionCount: g.transactions.length,
      transactions: g.transactions.sort((a, b) => b.date.localeCompare(a.date)),
    }));

    if (otherAmount > 0) {
      items.push({
        id: `${mode}-${dimension}-other`,
        label: 'Lainnya',
        amount: otherAmount,
        percentage: totalAmount > 0 ? (otherAmount / totalAmount) * 100 : 0,
        color: palette[palette.length - 1],
        transactionCount: otherTxs.length,
        transactions: otherTxs.sort((a, b) => b.date.localeCompare(a.date)),
      });
    }
  } else {
    items = sortedEntries.map(([label, g], idx) => ({
      id: `${mode}-${dimension}-${idx}-${label}`,
      label,
      amount: g.amount,
      percentage: totalAmount > 0 ? (g.amount / totalAmount) * 100 : 0,
      color: palette[idx % palette.length],
      transactionCount: g.transactions.length,
      transactions: g.transactions.sort((a, b) => b.date.localeCompare(a.date)),
    }));
  }

  return {
    monthKey,
    monthLabel: formatMonthLabelID(monthKey),
    dimension,
    mode,
    totalAmount,
    transactionCount: filtered.length,
    items,
  };
}

export function aggregateExpensesByDimension(
  transactions: Transaction[],
  monthKey: string,
  dimension: ExpenseDimension,
  maxVisibleSlices = 6
): MonthlyExpenseAnalytics {
  return aggregateCashflowByDimension(transactions, monthKey, dimension, 'expense', maxVisibleSlices);
}

export interface DonutLabelPlacement {
  item: ExpenseBreakdownItem;
  startAngle: number;
  endAngle: number;
  midAngle: number;
  labelX: number;
  labelY: number;
  dashLength: number;
  dashOffset: number;
}

export function computeDonutPlacements(
  items: ExpenseBreakdownItem[],
  centerX: number,
  centerY: number,
  ringRadius: number,
  labelRadius: number
): DonutLabelPlacement[] {
  const circumference = 2 * Math.PI * ringRadius;
  let cumulativeFraction = 0;

  return items.map((item) => {
    const fraction = Math.max(0, item.percentage) / 100;
    const startAngle = -90 + cumulativeFraction * 360;
    const sweepAngle = fraction * 360;
    const endAngle = startAngle + sweepAngle;
    const midAngle = startAngle + sweepAngle / 2;
    const rad = (midAngle * Math.PI) / 180;

    const dashLength = Math.max(0, fraction * circumference);
    const dashOffset = -cumulativeFraction * circumference;

    cumulativeFraction += fraction;

    return {
      item,
      startAngle,
      endAngle,
      midAngle,
      labelX: centerX + labelRadius * Math.cos(rad),
      labelY: centerY + labelRadius * Math.sin(rad),
      dashLength,
      dashOffset,
    };
  });
}
