/**
 * Modul kalkulasi kekayaan bersih, neraca keuangan pribadi,
 * arus kas, dan rasio kesehatan finansial.
 */

import {
  Asset,
  AssetCategory,
  Liability,
  Transaction,
  BalanceSheetSummary,
  HealthAssessment,
} from '../types/wealth';

/**
 * Format angka ke mata uang Rupiah (IDR).
 * Mendukung format lengkap (misal: "Rp 1.450.000.000") atau ringkas ("Rp 1,45 M")
 */
export function formatIDR(amount: number, compact = false): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return 'Rp 0';
  }

  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);

  if (compact) {
    if (absAmount >= 1_000_000_000) {
      const bValue = (absAmount / 1_000_000_000).toLocaleString('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
      return `${isNegative ? '-' : ''}Rp ${bValue} M`;
    }
    if (absAmount >= 1_000_000) {
      const mValue = (absAmount / 1_000_000).toLocaleString('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 1,
      });
      return `${isNegative ? '-' : ''}Rp ${mValue} Jt`;
    }
    if (absAmount >= 1_000) {
      const rbValue = (absAmount / 1_000).toLocaleString('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      });
      return `${isNegative ? '-' : ''}Rp ${rbValue} Rb`;
    }
  }

  const formatted = Math.round(absAmount).toLocaleString('id-ID');
  return `${isNegative ? '-' : ''}Rp ${formatted}`;
}

/**
 * Format persentase dengan 1 angka desimal
 */
export function formatPercent(value: number): string {
  if (isNaN(value) || value === null || value === undefined) return '0%';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

/**
 * Dapatkan label nama kategori aset yang ramah pengguna
 */
export function getAssetCategoryLabel(category: AssetCategory): string {
  switch (category) {
    case 'cash_equivalents':
      return 'Kas & Tabungan Bank';
    case 'capital_market':
      return 'Investasi Pasar Modal';
    case 'crypto_gold':
      return 'Emas & Kripto';
    case 'pension_insurance':
      return 'Dana Pensiun & DPLK';
    case 'real_estate':
      return 'Properti & Lahan';
    case 'vehicles_tangible':
      return 'Kendaraan & Aset Fisik';
    default:
      return 'Aset Lainnya';
  }
}

/**
 * Hitung agregat total aset berdasarkan kategori dan kelompok (keuangan vs properti riil)
 */
export function calculateAssetTotals(assets: Asset[]): {
  cashAndEquivalents: number;
  capitalMarket: number;
  cryptoAndGold: number;
  pensionAndInsurance: number;
  totalFinancialAssets: number;
  realEstate: number;
  vehiclesAndTangible: number;
  totalRealAssets: number;
  totalAssets: number;
  byCategory: Record<AssetCategory, number>;
  totalPassiveMonthlyYield: number;
} {
  const byCategory: Record<AssetCategory, number> = {
    cash_equivalents: 0,
    capital_market: 0,
    crypto_gold: 0,
    pension_insurance: 0,
    real_estate: 0,
    vehicles_tangible: 0,
  };

  let totalPassiveMonthlyYield = 0;

  for (const asset of assets) {
    const val = asset.currentValue || 0;
    if (byCategory[asset.category] !== undefined) {
      byCategory[asset.category] += val;
    }
    if (asset.monthlyIncomeYield && asset.monthlyIncomeYield > 0) {
      totalPassiveMonthlyYield += asset.monthlyIncomeYield;
    }
  }

  const totalFinancialAssets =
    byCategory.cash_equivalents +
    byCategory.capital_market +
    byCategory.crypto_gold +
    byCategory.pension_insurance;

  const totalRealAssets =
    byCategory.real_estate + byCategory.vehicles_tangible;

  const totalAssets = totalFinancialAssets + totalRealAssets;

  return {
    cashAndEquivalents: byCategory.cash_equivalents,
    capitalMarket: byCategory.capital_market,
    cryptoAndGold: byCategory.crypto_gold,
    pensionAndInsurance: byCategory.pension_insurance,
    totalFinancialAssets,
    realEstate: byCategory.real_estate,
    vehiclesAndTangible: byCategory.vehicles_tangible,
    totalRealAssets,
    totalAssets,
    byCategory,
    totalPassiveMonthlyYield,
  };
}

/**
 * Hitung total kewajiban / hutang, memisahkan jangka pendek vs jangka panjang
 */
export function calculateLiabilityTotals(liabilities: Liability[]): {
  shortTermLiabilities: number;
  longTermLiabilities: number;
  totalLiabilities: number;
  totalMonthlyPayments: number;
} {
  let shortTermLiabilities = 0;
  let longTermLiabilities = 0;
  let totalMonthlyPayments = 0;

  for (const item of liabilities) {
    const bal = item.currentBalance || 0;
    totalMonthlyPayments += item.monthlyPayment || 0;

    // Hutang kartu kredit atau pinjaman dengan sisa tenor <= 12 bulan digolongkan jangka pendek
    if (
      item.category === 'credit_card' ||
      item.termMonthsRemaining <= 12
    ) {
      shortTermLiabilities += bal;
    } else {
      longTermLiabilities += bal;
    }
  }

  return {
    shortTermLiabilities,
    longTermLiabilities,
    totalLiabilities: shortTermLiabilities + longTermLiabilities,
    totalMonthlyPayments,
  };
}

/**
 * Hitung kekayaan bersih dasar (Net Worth = Total Aset - Total Liabilitas)
 */
export function calculateNetWorth(assets: Asset[], liabilities: Liability[]): number {
  const assetTotals = calculateAssetTotals(assets);
  const liabilityTotals = calculateLiabilityTotals(liabilities);
  return assetTotals.totalAssets - liabilityTotals.totalLiabilities;
}

/**
 * Hitung ringkasan arus kas untuk bulan tertentu (format monthKey: "YYYY-MM")
 */
export function calculateMonthlyCashflow(
  transactions: Transaction[],
  monthKey: string
): {
  totalIncome: number;
  totalExpense: number;
  monthlySurplus: number;
  savingsRate: number;
} {
  let totalIncome = 0;
  let totalExpense = 0;

  for (const t of transactions) {
    if (t.date.startsWith(monthKey)) {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else if (t.type === 'expense' || t.type === 'debt_payment') {
        totalExpense += t.amount;
      }
    }
  }

  const monthlySurplus = totalIncome - totalExpense;
  const savingsRate =
    totalIncome > 0 ? Math.max(0, (monthlySurplus / totalIncome) * 100) : 0;

  return {
    totalIncome,
    totalExpense,
    monthlySurplus,
    savingsRate,
  };
}

/**
 * Konversi kunci bulan YYYY-MM ke nama bulan Indonesia yang anggun
 */
export function formatMonthYearLabel(monthKey: string): string {
  if (!monthKey || monthKey.length < 7) return monthKey;
  const [yearStr, monthStr] = monthKey.split('-');
  const monthNum = parseInt(monthStr, 10);
  const months = [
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
  const name = months[monthNum - 1] || monthStr;
  return `${name} ${yearStr}`;
}

/**
 * Bangun neraca keuangan pribadi komprehensif untuk bulan tertentu
 */
export function buildComprehensiveBalanceSheet(
  assets: Asset[],
  liabilities: Liability[],
  transactions: Transaction[],
  monthKey: string,
  prevMonthNetWorth?: number
): BalanceSheetSummary {
  const assetTotals = calculateAssetTotals(assets);
  const liabilityTotals = calculateLiabilityTotals(liabilities);
  const cashflow = calculateMonthlyCashflow(transactions, monthKey);

  const netWorth = assetTotals.totalAssets - liabilityTotals.totalLiabilities;
  const previous = prevMonthNetWorth ?? netWorth;
  const netWorthChangeFromPrevMonth = netWorth - previous;
  const netWorthChangePercent =
    previous !== 0 ? (netWorthChangeFromPrevMonth / Math.abs(previous)) * 100 : 0;

  // Rasio Kesehatan Keuangan
  // 1. Emergency Fund (Berapa bulan pengeluaran yang dicover kas likuid)
  // Default asumsi pengeluaran jika bulan ini 0: ambil total cicilan bulanan * 2 atau standar 10jt
  const effectiveMonthlyExpense =
    cashflow.totalExpense > 0
      ? cashflow.totalExpense
      : liabilityTotals.totalMonthlyPayments * 2 || 15_000_000;

  const emergencyFundMonths =
    effectiveMonthlyExpense > 0
      ? assetTotals.cashAndEquivalents / effectiveMonthlyExpense
      : 0;

  // 2. Debt to Asset Ratio (%)
  const debtToAssetRatio =
    assetTotals.totalAssets > 0
      ? (liabilityTotals.totalLiabilities / assetTotals.totalAssets) * 100
      : 0;

  // 3. Debt Service Ratio (%) -> Cicilan per bulan / Pemasukan bulanan
  const debtServiceRatio =
    cashflow.totalIncome > 0
      ? (liabilityTotals.totalMonthlyPayments / cashflow.totalIncome) * 100
      : 0;

  // 4. Financial Independence Ratio (%) -> Passive Income Yield / Pengeluaran
  const financialIndependenceRatio =
    effectiveMonthlyExpense > 0
      ? (assetTotals.totalPassiveMonthlyYield / effectiveMonthlyExpense) * 100
      : 0;

  // 5. Liquidity Ratio (%) -> Kas Likuid / Kekayaan Bersih
  const liquidityRatio =
    netWorth > 0 ? (assetTotals.cashAndEquivalents / netWorth) * 100 : 0;

  return {
    periodMonthKey: monthKey,
    periodLabel: formatMonthYearLabel(monthKey),
    cashAndEquivalents: assetTotals.cashAndEquivalents,
    capitalMarket: assetTotals.capitalMarket,
    cryptoAndGold: assetTotals.cryptoAndGold,
    pensionAndInsurance: assetTotals.pensionAndInsurance,
    totalFinancialAssets: assetTotals.totalFinancialAssets,
    realEstate: assetTotals.realEstate,
    vehiclesAndTangible: assetTotals.vehiclesAndTangible,
    totalRealAssets: assetTotals.totalRealAssets,
    totalAssets: assetTotals.totalAssets,
    shortTermLiabilities: liabilityTotals.shortTermLiabilities,
    longTermLiabilities: liabilityTotals.longTermLiabilities,
    totalLiabilities: liabilityTotals.totalLiabilities,
    netWorth,
    netWorthChangeFromPrevMonth,
    netWorthChangePercent,
    totalIncome: cashflow.totalIncome,
    totalExpense: cashflow.totalExpense,
    monthlySurplus: cashflow.monthlySurplus,
    savingsRate: cashflow.savingsRate,
    emergencyFundMonths,
    debtToAssetRatio,
    debtServiceRatio,
    financialIndependenceRatio,
    liquidityRatio,
  };
}

/**
 * Analisis otomatis kondisi kesehatan keuangan pribadi berdasarkan indikator neraca
 */
export function evaluateFinancialHealth(
  summary: BalanceSheetSummary
): HealthAssessment {
  let score = 70; // Skor baseline
  const recommendations: HealthAssessment['recommendations'] = [];

  // 1. Evaluasi Dana Darurat
  if (summary.emergencyFundMonths >= 6) {
    score += 10;
  } else if (summary.emergencyFundMonths >= 3) {
    score += 5;
  } else {
    score -= 15;
    recommendations.push({
      title: 'Perkuat Dana Darurat',
      description: `Dana darurat Anda saat ini mencukupi ${summary.emergencyFundMonths.toFixed(
        1
      )} bulan pengeluaran. Idealnya siapkan minimal 3 hingga 6 bulan pengeluaran di instrumen likuid (tabungan/deposito).`,
      priority: 'high',
      category: 'emergency_fund',
    });
  }

  // 2. Evaluasi Rasio Hutang (Debt-to-Asset)
  if (summary.debtToAssetRatio < 20) {
    score += 10;
  } else if (summary.debtToAssetRatio <= 35) {
    score += 5;
  } else if (summary.debtToAssetRatio > 50) {
    score -= 15;
    recommendations.push({
      title: 'Beban Hutang Melebihi Batas Aman',
      description: `Rasio hutang terhadap aset Anda sebesar ${summary.debtToAssetRatio.toFixed(
        1
      )}% (ambang batas sehat < 35%). Prioritaskan percepatan pelunasan pinjaman berbunga tinggi.`,
      priority: 'high',
      category: 'debt',
    });
  }

  // 3. Evaluasi Debt Service Ratio (Porsi cicilan dari pendapatan)
  if (summary.debtServiceRatio > 35) {
    score -= 10;
    recommendations.push({
      title: 'Beban Cicilan Bulanan Cukup Berat',
      description: `Cicilan bulanan memakan ${summary.debtServiceRatio.toFixed(
        1
      )}% dari pendapatan bulanan. Standar perbankan menyarankan alokasi cicilan maksimal 30-35%.`,
      priority: 'medium',
      category: 'debt',
    });
  }

  // 4. Evaluasi Alokasi Tabungan / Investasi
  if (summary.savingsRate >= 30) {
    score += 10;
  } else if (summary.savingsRate >= 15) {
    score += 5;
  } else if (summary.savingsRate < 10) {
    score -= 5;
    recommendations.push({
      title: 'Tingkatkan Rasio Tabungan & Investasi',
      description: `Tingkat tabungan Anda bulan ini ${summary.savingsRate.toFixed(
        1
      )}%. Targetkan minimal 20% dari penghasilan disisihkan ke aset produktif.`,
      priority: 'medium',
      category: 'investment',
    });
  }

  // 5. Evaluasi Diversifikasi (Properti vs Keuangan)
  const propRatio =
    summary.totalAssets > 0
      ? (summary.totalRealAssets / summary.totalAssets) * 100
      : 0;
  if (propRatio > 75) {
    recommendations.push({
      title: 'Tingkatkan Diversifikasi Aset Likuid',
      description: `Sebesar ${propRatio.toFixed(
        1
      )}% kekayaan Anda terikat pada aset fisik/properti. Pertimbangkan memperbanyak investasi likuid (saham/obligasi/reksadana).`,
      priority: 'low',
      category: 'property',
    });
  }

  const normalizedScore = Math.min(100, Math.max(20, Math.round(score)));

  let status: HealthAssessment['status'] = 'Sehat';
  if (normalizedScore >= 85) status = 'Sangat Sehat';
  else if (normalizedScore >= 70) status = 'Sehat';
  else if (normalizedScore >= 55) status = 'Cukup';
  else status = 'Perlu Perhatian';

  if (recommendations.length === 0) {
    recommendations.push({
      title: 'Struktur Keuangan Sangat Prima',
      description:
        'Kekayaan bersih Anda tumbuh stabil dengan neraca yang seimbang antara aset likuid dan properti bernilai tinggi.',
      priority: 'low',
      category: 'investment',
    });
  }

  return {
    score: normalizedScore,
    status,
    recommendations,
  };
}
