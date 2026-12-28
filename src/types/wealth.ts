/**
 * Tipe Data untuk Dashboard Kekayaan Pribadi, Portofolio Aset,
 * Transaksi Keuangan, dan Neraca Pribadi Otomatis.
 */

export type AssetCategory =
  | 'cash_equivalents' // Kas & Setara Kas (Tabungan, Deposito, Dompet Digital)
  | 'capital_market'   // Pasar Modal (Saham IHSG/Global, Reksadana, SBN, ETF)
  | 'crypto_gold'      // Logam Mulia & Kripto (Emas Antam, BTC, ETH)
  | 'real_estate'      // Properti Riil (Rumah Tinggal, Apartemen Sewa, Tanah Kavling, Ruko)
  | 'vehicles_tangible'// Aset Fisik & Koleksi (Mobil, Motor, Koleksi Bernilai)
  | 'pension_insurance';// Dana Pensiun & Asuransi Investasi (DPLK, Nilai Tunai Unit Link)

export type AssetType = 'financial' | 'property';

export interface Asset {
  id: string;
  name: string;
  category: AssetCategory;
  type: AssetType;
  currentValue: number;         // Nilai pasar saat ini (IDR)
  acquisitionCost: number;      // Modal / harga perolehan awal (IDR)
  acquisitionDate: string;      // Format: YYYY-MM-DD
  institutionOrLocation: string;// e.g. "Bank BCA", "Bibit/Stockbit", "BSD City Sektor 7"
  monthlyIncomeYield?: number;  // Pendapatan pasif bulanan (sewa/dividen), optional
  notes?: string;
  updatedAt: string;
}

export type LiabilityCategory =
  | 'mortgage'       // KPR (Kredit Pemilikan Rumah)
  | 'vehicle_loan'   // KKB (Kredit Kendaraan Bermotor)
  | 'credit_card'    // Kartu Kredit
  | 'personal_loan'  // Pinjaman Pribadi / KTA
  | 'business_debt'  // Hutang Usaha / Lainnya
  | 'other';

export interface Liability {
  id: string;
  name: string;
  category: LiabilityCategory;
  currentBalance: number;       // Sisa pokok hutang saat ini (IDR)
  originalAmount: number;       // Pokok pinjaman awal (IDR)
  interestRateAnnual: number;   // Suku bunga tahunan (misal 7.5%)
  monthlyPayment: number;       // Cicilan per bulan (IDR)
  lender: string;               // Lembaga pembiayaan / Bank
  dueDateDay: number;           // Tanggal jatuh tempo per bulan (1-31)
  termMonthsRemaining: number;  // Sisa tenor (bulan)
  linkedAssetId?: string;       // ID aset terkait (misal KPR terhubung ke Rumah BSD)
  notes?: string;
  updatedAt: string;
}

export type TransactionType =
  | 'income'          // Pemasukan rutin/bonus
  | 'expense'         // Pengeluaran operasional/hidup
  | 'asset_buy'       // Pembelian / Top Up Aset
  | 'asset_sell'      // Penjualan / Likuidasi Aset
  | 'debt_payment'    // Pembayaran Cicilan Hutang
  | 'revaluation';    // Penyesuaian Nilai Pasar Aset (Capital Gain/Loss)

export interface Transaction {
  id: string;
  date: string;       // Format: YYYY-MM-DD
  type: TransactionType;
  amount: number;     // Nilai transaksi (IDR)
  category: string;   // Kategori (e.g. "Gaji & THR", "Hasil Sewa", "Makan & Transport", "Cicilan KPR")
  description: string;
  assetId?: string;   // Aset terkait jika ada
  liabilityId?: string;// Liabilitas terkait jika ada
  sourceAccount?: string; // Akun sumber (e.g. "BCA Tahapan")
}

export interface BalanceSheetSummary {
  periodMonthKey: string; // YYYY-MM
  periodLabel: string;    // e.g. "Maret 2026"
  
  // Aset
  cashAndEquivalents: number;
  capitalMarket: number;
  cryptoAndGold: number;
  pensionAndInsurance: number;
  totalFinancialAssets: number;
  
  realEstate: number;
  vehiclesAndTangible: number;
  totalRealAssets: number;
  
  totalAssets: number;
  
  // Kewajiban / Liabilitas
  shortTermLiabilities: number; // Kartu kredit & cicilan jatuh tempo < 1 thn
  longTermLiabilities: number;  // KPR & KKB sisa pokok > 1 thn
  totalLiabilities: number;
  
  // Ekuitas / Kekayaan Bersih
  netWorth: number; // Total Aset - Total Liabilitas
  netWorthChangeFromPrevMonth: number;
  netWorthChangePercent: number;
  
  // Arus Kas Periode
  totalIncome: number;
  totalExpense: number;
  monthlySurplus: number;
  savingsRate: number; // Dalam persen (%)
  
  // Rasio Kesehatan Finansial
  emergencyFundMonths: number; // Kas / Pengeluaran Bulanan
  debtToAssetRatio: number;    // Total Liabilitas / Total Aset (%)
  debtServiceRatio: number;    // Total Cicilan Bulanan / Total Pemasukan Bulanan (%)
  financialIndependenceRatio: number; // Pendapatan Pasif / Pengeluaran (%)
  liquidityRatio: number;      // Aset Likuid / Kekayaan Bersih (%)
}

export interface HealthAssessment {
  score: number; // 0 - 100
  status: 'Sangat Sehat' | 'Sehat' | 'Cukup' | 'Perlu Perhatian';
  recommendations: Array<{
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
    category: 'emergency_fund' | 'debt' | 'investment' | 'property';
  }>;
}

export type GoalCategory =
  | 'savings'      // Target Tabungan / Dana Darurat / Rencana Pengeluaran
  | 'debt_payoff'  // Target Pelunasan Hutang (KPR, KKB, Kartu Kredit)
  | 'investment'   // Target Akumulasi Investasi Portofolio
  | 'property';    // Target Beli Properti / DP Rumah

export interface FinancialGoal {
  id: string;
  title: string;
  category: GoalCategory;
  targetAmount: number;     // Target nominal yang ingin dicapai (IDR)
  currentAmount: number;    // Jumlah terkumpul / pokok terbayar saat ini (IDR)
  deadlineDate: string;     // Target batas waktu (YYYY-MM-DD)
  linkedAssetId?: string;   // Opsional: terhubung langsung ke akun aset
  linkedLiabilityId?: string;// Opsional: terhubung langsung ke kewajiban/hutang
  notes?: string;
  createdAt: string;
}

export interface MonthlyBudget {
  id: string;
  monthKey: string;         // YYYY-MM
  category: string;         // e.g. "Kebutuhan Pokok & Belanja", "Makan & Transport", "Utilitas & Listrik", dll
  allocatedAmount: number;  // Anggaran yang direncanakan (IDR)
  notes?: string;
}

export interface DailyCashflowSummary {
  date: string;             // YYYY-MM-DD
  dayNumber: number;        // 1-31
  income: number;
  expense: number;
  net: number;              // income - expense
  transactionCount: number;
  transactions: Transaction[];
  isNoSpendDay: boolean;    // Tidak ada pengeluaran sama sekali di hari ini (achievement!)
}

export interface StreakInfo {
  currentStreak: number;
  hasLoggedToday: boolean;
  longestStreak: number;
  totalLoggedDays: number;
  noSpendDaysThisMonth: number;
}

export interface AISpendingAnalysis {
  executiveSummary: string;
  healthRating: string;
  spendingPatterns: Array<{
    title: string;
    observation: string;
    impact: string;
  }>;
  flaggedCategories: Array<{
    category: string;
    spentAmount: number;
    reason: string;
    urgency: string;
  }>;
  savingRecommendations: Array<{
    title: string;
    category: string;
    actionPlan: string;
    estimatedMonthlySavings: number;
    effortLevel: string;
  }>;
  potentialMonthlySavingsTotal: number;
  actionableNextSteps: string[];
  generatedAt?: string;
}

export type AIHumorTone = 'lucu_roasting' | 'lucu_gemas' | 'smart_kalem';

export interface AIFinancialAnalysis {
  funnyTitle: string;
  humorTone: AIHumorTone;
  healthRating: string;
  financialMemeQuote: string;
  executiveSummary: string;
  spendingInsights: Array<{
    title: string;
    roastOrJoke: string;
    observation: string;
    actionableAdvice: string;
  }>;
  assetManagementAdvice: Array<{
    assetCategory: string;
    currentCondition: string;
    humorousTake: string;
    smartStrategy: string;
    potentialImpact: string;
  }>;
  flaggedLeaks: Array<{
    category: string;
    spentAmount: number;
    funnyReason: string;
    urgency: 'Tinggi (Darurat)' | 'Sedang (Rem Dikit)' | 'Rendah (Aman)';
  }>;
  savingAndInvestmentHacks: Array<{
    title: string;
    actionPlan: string;
    estimatedMonthlyImpact: number;
    funDifficulty: 'Semudah Rebahan' | 'Butuh Niat Sedikit' | 'Perlu Puasa Khilaf';
  }>;
  totalPotentialOptimization: number;
  tobatSteps: string[];
  generatedAt?: string;
}

export interface AIAssistantMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  highlightCategory?: string;
  isError?: boolean;
  retryQuestion?: string;
}

export interface Receivable {
  id: string;
  personName: string;
  amount: number;
  lentDate: string;      // YYYY-MM-DD
  dueDate?: string;      // YYYY-MM-DD
  notes?: string;
  isSettled: boolean;
  settledDate?: string;  // YYYY-MM-DD
}

export interface RecurringBill {
  id: string;
  title: string;
  type: TransactionType;
  amount: number;
  category: string;
  dueDay: number;        // 1-31
  sourceAccount?: string;
  notes?: string;
  lastLoggedMonth?: string; // YYYY-MM
}
