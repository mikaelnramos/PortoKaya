import {
  Transaction,
  MonthlyBudget,
  DailyCashflowSummary,
  StreakInfo,
} from '../types/wealth';

/**
 * Hitung ringkasan net cashflow untuk setiap hari dalam satu bulan kalender
 */
export function calculateDailyCashflowCalendar(
  transactions: Transaction[],
  monthKey: string // YYYY-MM
): {
  days: DailyCashflowSummary[];
  totalMonthIncome: number;
  totalMonthExpense: number;
  totalMonthNet: number;
  surplusDaysCount: number;
  deficitDaysCount: number;
  noSpendDaysCount: number;
} {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10); // 1-12

  // Dapatkan jumlah hari dalam bulan ini
  const daysInMonth = new Date(year, month, 0).getDate();

  let totalMonthIncome = 0;
  let totalMonthExpense = 0;
  let surplusDaysCount = 0;
  let deficitDaysCount = 0;
  let noSpendDaysCount = 0;

  const days: DailyCashflowSummary[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dayPadded = String(day).padStart(2, '0');
    const dateStr = `${monthKey}-${dayPadded}`;

    const txsInDay = transactions.filter((t) => t.date === dateStr);

    let income = 0;
    let expense = 0;

    for (const t of txsInDay) {
      if (t.type === 'income') {
        income += t.amount;
      } else if (t.type === 'expense' || t.type === 'debt_payment') {
        expense += t.amount;
      }
    }

    const net = income - expense;
    const isNoSpendDay = expense === 0;

    totalMonthIncome += income;
    totalMonthExpense += expense;

    if (net > 0) surplusDaysCount++;
    if (net < 0) deficitDaysCount++;
    if (isNoSpendDay) noSpendDaysCount++;

    days.push({
      date: dateStr,
      dayNumber: day,
      income,
      expense,
      net,
      transactionCount: txsInDay.length,
      transactions: txsInDay,
      isNoSpendDay,
    });
  }

  return {
    days,
    totalMonthIncome,
    totalMonthExpense,
    totalMonthNet: totalMonthIncome - totalMonthExpense,
    surplusDaysCount,
    deficitDaysCount,
    noSpendDaysCount,
  };
}

export interface BudgetStatusItem {
  budget: MonthlyBudget;
  spentAmount: number;
  remainingAmount: number;
  percentUsed: number;
  isOverBudget: boolean;
  status: 'safe' | 'warning' | 'danger';
}

/**
 * Hitung status realisasi anggaran per kategori untuk bulan tertentu
 */
export function calculateBudgetProgress(
  budgets: MonthlyBudget[],
  transactions: Transaction[],
  monthKey: string
): {
  items: BudgetStatusItem[];
  totalAllocated: number;
  totalSpent: number;
  totalRemaining: number;
  overallPercentUsed: number;
} {
  const filteredBudgets = budgets.filter((b) => b.monthKey === monthKey);

  let totalAllocated = 0;
  let totalSpent = 0;

  const items: BudgetStatusItem[] = filteredBudgets.map((b) => {
    totalAllocated += b.allocatedAmount;

    // Cari transaksi pengeluaran bulan ini yang cocok dengan kategori anggaran
    const matchingExpenses = transactions.filter((t) => {
      const isThisMonth = t.date.startsWith(monthKey);
      const isExpense = t.type === 'expense' || t.type === 'debt_payment' || t.type === 'asset_buy';
      if (!isThisMonth || !isExpense) return false;

      // Matching kategori fleksibel
      return (
        t.category.toLowerCase().includes(b.category.toLowerCase()) ||
        b.category.toLowerCase().includes(t.category.toLowerCase())
      );
    });

    const spent = matchingExpenses.reduce((sum, t) => sum + t.amount, 0);
    totalSpent += spent;

    const remaining = b.allocatedAmount - spent;
    const percent = b.allocatedAmount > 0 ? (spent / b.allocatedAmount) * 100 : 0;
    const isOver = spent > b.allocatedAmount;

    let status: 'safe' | 'warning' | 'danger' = 'safe';
    if (percent >= 100) status = 'danger';
    else if (percent >= 80) status = 'warning';

    return {
      budget: b,
      spentAmount: spent,
      remainingAmount: remaining,
      percentUsed: percent,
      isOverBudget: isOver,
      status,
    };
  });

  const totalRemaining = totalAllocated - totalSpent;
  const overallPercentUsed =
    totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0;

  return {
    items,
    totalAllocated,
    totalSpent,
    totalRemaining,
    overallPercentUsed,
  };
}

/**
 * Hitung streak hari berturut-turut mencatat transaksi
 */
export function calculateUserStreak(
  transactions: Transaction[],
  referenceDateStr?: string
): StreakInfo {
  const today = referenceDateStr || new Date().toISOString().split('T')[0];
  const uniqueDates = Array.from(new Set(transactions.map((t) => t.date))).sort().reverse();

  const hasLoggedToday = uniqueDates.includes(today);

  let currentStreak = 0;
  let cursor = new Date(today);

  // Jika hari ini belum dicatat, cek apakah kemarin dicatat agar streak tidak putus
  if (!hasLoggedToday) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (true) {
    const checkStr = cursor.toISOString().split('T')[0];
    if (uniqueDates.includes(checkStr)) {
      currentStreak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  // Hitung no spend days di bulan berjalan
  const currentMonthKey = today.slice(0, 7);
  const daysInCurrentMonth = parseInt(today.slice(8, 10), 10);
  let noSpendCount = 0;

  for (let d = 1; d <= daysInCurrentMonth; d++) {
    const dStr = `${currentMonthKey}-${String(d).padStart(2, '0')}`;
    const dayTxs = transactions.filter(
      (t) => t.date === dStr && (t.type === 'expense' || t.type === 'debt_payment')
    );
    if (dayTxs.length === 0) {
      noSpendCount++;
    }
  }

  return {
    currentStreak: hasLoggedToday ? currentStreak : currentStreak,
    hasLoggedToday,
    longestStreak: Math.max(currentStreak, 7),
    totalLoggedDays: uniqueDates.length,
    noSpendDaysThisMonth: noSpendCount,
  };
}
