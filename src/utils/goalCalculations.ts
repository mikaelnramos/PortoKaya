import { FinancialGoal, GoalCategory, Asset, Liability } from '../types/wealth';

export interface GoalProgressResult {
  effectiveCurrentAmount: number;
  targetAmount: number;
  remainingAmount: number;
  progressPercent: number;
  isAchieved: boolean;
  monthsRemaining: number;
  requiredMonthlySavings: number;
  isOverdue: boolean;
}

/**
 * Mendapatkan label bahasa Indonesia untuk kategori target keuangan
 */
export function getGoalCategoryLabel(category: GoalCategory): string {
  switch (category) {
    case 'savings':
      return 'Target Tabungan';
    case 'debt_payoff':
      return 'Pelunasan Hutang';
    case 'investment':
      return 'Target Investasi';
    case 'property':
      return 'Target Properti';
    default:
      return 'Target Keuangan';
  }
}

/**
 * Hitung selisih bulan dari tanggal referensi ke tanggal tenggat (deadline)
 */
export function calculateMonthsRemaining(
  deadlineDateStr: string,
  referenceDate = new Date()
): number {
  if (!deadlineDateStr) return 0;
  const deadline = new Date(deadlineDateStr);
  if (isNaN(deadline.getTime())) return 0;

  const yearDiff = deadline.getFullYear() - referenceDate.getFullYear();
  const monthDiff = deadline.getMonth() - referenceDate.getMonth();
  const totalMonths = yearDiff * 12 + monthDiff;

  return totalMonths;
}

/**
 * Hitung progres, persentase, dan kebutuhan alokasi bulanan target keuangan
 */
export function calculateGoalProgress(
  goal: FinancialGoal,
  assets: Asset[] = [],
  liabilities: Liability[] = [],
  referenceDate = new Date()
): GoalProgressResult {
  let effectiveCurrent = goal.currentAmount || 0;

  // Jika ditautkan ke akun aset (misal target tabungan ditautkan ke Dana Darurat)
  if (goal.linkedAssetId) {
    const matchedAsset = assets.find((a) => a.id === goal.linkedAssetId);
    if (matchedAsset) {
      effectiveCurrent = matchedAsset.currentValue || 0;
    }
  }

  // Jika ditautkan ke liabilitas (target pelunasan hutang KPR / KKB)
  if (goal.linkedLiabilityId) {
    const matchedLiability = liabilities.find((l) => l.id === goal.linkedLiabilityId);
    if (matchedLiability) {
      const original = matchedLiability.originalAmount || matchedLiability.currentBalance;
      // Progres pelunasan = pokok awal dikurangi sisa saldo saat ini
      const totalPaidOff = Math.max(0, original - matchedLiability.currentBalance);
      effectiveCurrent = totalPaidOff;
    }
  }

  const target = Math.max(1, goal.targetAmount);
  const remaining = Math.max(0, target - effectiveCurrent);
  const progressPercent = Math.min(100, Math.max(0, (effectiveCurrent / target) * 100));
  const isAchieved = effectiveCurrent >= target;

  const monthsRemaining = calculateMonthsRemaining(goal.deadlineDate, referenceDate);
  const isOverdue = monthsRemaining <= 0 && !isAchieved;

  let requiredMonthlySavings = 0;
  if (!isAchieved) {
    if (monthsRemaining > 0) {
      requiredMonthlySavings = remaining / monthsRemaining;
    } else {
      requiredMonthlySavings = remaining;
    }
  }

  return {
    effectiveCurrentAmount: effectiveCurrent,
    targetAmount: target,
    remainingAmount: remaining,
    progressPercent,
    isAchieved,
    monthsRemaining,
    requiredMonthlySavings,
    isOverdue,
  };
}
