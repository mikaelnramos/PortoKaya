import {
  Transaction,
  MonthlyBudget,
  AISpendingAnalysis,
  AIFinancialAnalysis,
  AIHumorTone,
  Asset,
  Liability,
  FinancialGoal,
} from '../types/wealth';

export interface SpendingDataPackage {
  period: string;
  totalIncome: number;
  totalExpense: number;
  netCashflow: number;
  savingsRate: number;
  categoriesBreakdown: Array<{
    category: string;
    amount: number;
    percentage: number;
    transactionCount: number;
  }>;
  topExpenses: Array<{
    date: string;
    category: string;
    description: string;
    amount: number;
  }>;
  budgetsComparison?: Array<{
    category: string;
    allocated: number;
    spent: number;
    isOverBudget: boolean;
  }>;
}

export interface AssetsDataPackage {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  assetsList: Array<{
    name: string;
    category: string;
    currentValue: number;
    monthlyYield?: number;
  }>;
  liabilitiesList: Array<{
    name: string;
    category: string;
    currentBalance: number;
    monthlyPayment: number;
    lender?: string;
  }>;
  goalsList?: Array<{
    title: string;
    category: string;
    targetAmount: number;
    currentAmount: number;
  }>;
}

export interface ComprehensiveFinancialPackage {
  period: string;
  spendingData: SpendingDataPackage;
  assetsData: AssetsDataPackage;
}

/**
 * Mempersiapkan agregasi data transaksi dan anggaran untuk prompt analisis pengeluaran AI
 */
export function prepareSpendingPayload(
  transactions: Transaction[],
  budgets: MonthlyBudget[] = [],
  period: string = 'Maret 2026'
): SpendingDataPackage {
  const expenseTxs = transactions.filter((t) => t.type === 'expense' || t.type === 'debt_payment');
  const incomeTxs = transactions.filter((t) => t.type === 'income');

  const totalExpense = expenseTxs.reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = incomeTxs.reduce((sum, t) => sum + t.amount, 0);
  const netCashflow = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (netCashflow / totalIncome) * 100 : 0;

  const catMap = new Map<string, { amount: number; count: number }>();
  expenseTxs.forEach((t) => {
    const existing = catMap.get(t.category) || { amount: 0, count: 0 };
    catMap.set(t.category, {
      amount: existing.amount + t.amount,
      count: existing.count + 1,
    });
  });

  const categoriesBreakdown = Array.from(catMap.entries())
    .map(([category, val]) => ({
      category,
      amount: val.amount,
      percentage: totalExpense > 0 ? (val.amount / totalExpense) * 100 : 0,
      transactionCount: val.count,
    }))
    .sort((a, b) => b.amount - a.amount);

  const topExpenses = [...expenseTxs]
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)
    .map((t) => ({
      date: t.date,
      category: t.category,
      description: t.description,
      amount: t.amount,
    }));

  const budgetsComparison = budgets.map((b) => {
    const spent = b.monthKey
      ? expenseTxs
          .filter((t) => t.category === b.category && t.date.startsWith(b.monthKey))
          .reduce((sum, t) => sum + t.amount, 0)
      : catMap.get(b.category)?.amount || 0;
    return {
      category: b.category,
      allocated: b.allocatedAmount,
      spent,
      isOverBudget: spent > b.allocatedAmount,
    };
  });

  return {
    period,
    totalIncome,
    totalExpense,
    netCashflow,
    savingsRate,
    categoriesBreakdown,
    topExpenses,
    budgetsComparison,
  };
}

/**
 * Mengemas seluruh data transaksi, anggaran, portofolio aset, dan kewajiban dari localStorage
 */
export function prepareComprehensiveFinancialPayload(
  transactions: Transaction[],
  assets: Asset[],
  liabilities: Liability[],
  budgets: MonthlyBudget[] = [],
  goals: FinancialGoal[] = [],
  period: string = 'Bulan Berjalan'
): ComprehensiveFinancialPackage {
  const spendingData = prepareSpendingPayload(transactions, budgets, period);

  const totalAssets = assets.reduce((s, a) => s + (a.currentValue || 0), 0);
  const totalLiabilities = liabilities.reduce((s, l) => s + (l.currentBalance || 0), 0);
  const netWorth = totalAssets - totalLiabilities;

  const assetsList = assets.map((a) => ({
    name: a.name,
    category: a.category,
    currentValue: a.currentValue,
    monthlyYield: a.monthlyIncomeYield,
  }));

  const liabilitiesList = liabilities.map((l) => ({
    name: l.name,
    category: l.category,
    currentBalance: l.currentBalance,
    monthlyPayment: l.monthlyPayment,
    lender: l.lender,
  }));

  const goalsList = goals.map((g) => ({
    title: g.title,
    category: g.category,
    targetAmount: g.targetAmount,
    currentAmount: g.currentAmount,
  }));

  return {
    period,
    spendingData,
    assetsData: {
      totalAssets,
      totalLiabilities,
      netWorth,
      assetsList,
      liabilitiesList,
      goalsList,
    },
  };
}

/**
 * Membangun ringkasan konteks keuangan lengkap dari localStorage untuk Tanya Dukun Finansial AI
 */
export function buildFinancialGuruContext(
  transactions: Transaction[],
  assets: Asset[],
  liabilities: Liability[],
  budgets: MonthlyBudget[] = [],
  goals: FinancialGoal[] = []
): string {
  const pkg = prepareComprehensiveFinancialPayload(
    transactions,
    assets,
    liabilities,
    budgets,
    goals,
    'Bulan Berjalan'
  );
  const { spendingData, assetsData } = pkg;

  const lines: string[] = [
    `Pemasukan: Rp ${spendingData.totalIncome.toLocaleString('id-ID')}`,
    `Pengeluaran: Rp ${spendingData.totalExpense.toLocaleString('id-ID')}`,
    `Arus Kas Bersih: Rp ${spendingData.netCashflow.toLocaleString('id-ID')} (Rasio Tabungan: ${spendingData.savingsRate.toFixed(1)}%)`,
    `Total Aset: Rp ${assetsData.totalAssets.toLocaleString('id-ID')}`,
    `Total Hutang: Rp ${assetsData.totalLiabilities.toLocaleString('id-ID')}`,
    `Kekayaan Bersih (Net Worth): Rp ${assetsData.netWorth.toLocaleString('id-ID')}`,
  ];

  if (spendingData.categoriesBreakdown.length > 0) {
    lines.push(
      `Kategori Pengeluaran Terbesar: ${spendingData.categoriesBreakdown
        .slice(0, 5)
        .map((c) => `${c.category} Rp ${c.amount.toLocaleString('id-ID')} (${c.percentage.toFixed(1)}%)`)
        .join('; ')}`
    );
  }

  if (spendingData.topExpenses.length > 0) {
    lines.push(
      `Transaksi Terbesar: ${spendingData.topExpenses
        .slice(0, 5)
        .map((t) => `[${t.date}] ${t.description} (${t.category}) Rp ${t.amount.toLocaleString('id-ID')}`)
        .join('; ')}`
    );
  }

  if (spendingData.budgetsComparison && spendingData.budgetsComparison.length > 0) {
    lines.push(
      `Anggaran Bulanan: ${spendingData.budgetsComparison
        .map(
          (b) =>
            `${b.category} terpakai Rp ${b.spent.toLocaleString('id-ID')} / plafon Rp ${b.allocated.toLocaleString('id-ID')}${b.isOverBudget ? ' (OVER)' : ''}`
        )
        .join('; ')}`
    );
  }

  if (assetsData.assetsList.length > 0) {
    lines.push(
      `Daftar Aset: ${assetsData.assetsList
        .map(
          (a) =>
            `${a.name} [${a.category}] Rp ${a.currentValue.toLocaleString('id-ID')}${a.monthlyYield ? ` (+Rp ${a.monthlyYield.toLocaleString('id-ID')}/bln)` : ''}`
        )
        .join('; ')}`
    );
  }

  if (assetsData.liabilitiesList.length > 0) {
    lines.push(
      `Daftar Hutang: ${assetsData.liabilitiesList
        .map(
          (l) =>
            `${l.name} sisa Rp ${l.currentBalance.toLocaleString('id-ID')}, cicilan Rp ${l.monthlyPayment.toLocaleString('id-ID')}/bln`
        )
        .join('; ')}`
    );
  }

  if (assetsData.goalsList && assetsData.goalsList.length > 0) {
    lines.push(
      `Target Finansial: ${assetsData.goalsList
        .map(
          (g) =>
            `${g.title} Rp ${g.currentAmount.toLocaleString('id-ID')} / Rp ${g.targetAmount.toLocaleString('id-ID')}`
        )
        .join('; ')}`
    );
  }

  return lines.join('\n');
}

/**
 * Panggil API server-side endpoint /api/ai/spending-analysis (Legacy support)
 */
export async function requestAISpendingAnalysis(
  payload: SpendingDataPackage,
  userGoalContext?: string
): Promise<{ success: boolean; analysis?: AISpendingAnalysis; error?: string }> {
  try {
    const response = await fetch('/api/ai/spending-analysis', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...payload,
        userGoalContext,
      }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      return {
        success: false,
        error: data?.error || `Gagal menganalisis (${response.status}).`,
      };
    }

    if (data?.analysis) {
      return {
        success: true,
        analysis: {
          ...data.analysis,
          generatedAt: data.generatedAt || new Date().toISOString(),
        },
      };
    }

    throw new Error('Format data tidak sesuai dari server.');
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Koneksi ke layanan AI terputus. Silakan coba lagi.',
    };
  }
}

/**
 * Panggil API analisis keuangan cerdas dengan bahasa lucu (Spending + Asset Management)
 */
export async function requestAIFinancialAnalysis(
  pkg: ComprehensiveFinancialPackage,
  humorTone: AIHumorTone = 'lucu_roasting'
): Promise<{ success: boolean; analysis?: AIFinancialAnalysis; error?: string }> {
  try {
    const response = await fetch('/api/ai/financial-analysis', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        period: pkg.period,
        humorTone,
        spendingData: pkg.spendingData,
        assetsData: pkg.assetsData,
      }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      return {
        success: false,
        error: data?.error || `Gagal menganalisis portofolio (${response.status}).`,
      };
    }

    if (data?.analysis) {
      return {
        success: true,
        analysis: {
          ...data.analysis,
          humorTone,
          generatedAt: data.generatedAt || new Date().toISOString(),
        },
      };
    }

    throw new Error('Data tidak valid dari server.');
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Koneksi ke layanan AI terputus. Silakan coba lagi.',
    };
  }
}

/**
 * Tanya Penasihat Finansial Lucu (Interactive Q&A)
 */
export async function askAIFinancialGuru(
  question: string,
  humorTone: AIHumorTone,
  summaryContext: string,
  conversationHistory: Array<{ role: 'user' | 'model'; text: string }> = []
): Promise<{
  success: boolean;
  answer: string;
  funnyKeyTakeaway: string;
  actionableTips: string[];
  error?: string;
}> {
  try {
    const res = await fetch('/api/ai/ask-financial-guru', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, humorTone, summaryContext, conversationHistory }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        success: false,
        answer: '',
        funnyKeyTakeaway: '',
        actionableTips: [],
        error: data?.error || `Gagal menghubungi Dukun Finansial AI (${res.status}).`,
      };
    }

    if (!data?.answer) {
      throw new Error('Respon dari Dukun Finansial AI tidak lengkap.');
    }

    return {
      success: true,
      answer: data.answer,
      funnyKeyTakeaway: data.funnyKeyTakeaway || '',
      actionableTips: Array.isArray(data.actionableTips) ? data.actionableTips : [],
    };
  } catch (e: any) {
    return {
      success: false,
      answer: '',
      funnyKeyTakeaway: '',
      actionableTips: [],
      error: e?.message || 'Koneksi ke Dukun Finansial AI terputus. Silakan coba lagi.',
    };
  }
}

/**
 * Algoritma Heuristik Finansial Lucu & Cerdas (Fallback Lokal Kaya Fitur)
 */
export function generateHeuristicFunnyFinancialAnalysis(
  pkg: ComprehensiveFinancialPackage,
  humorTone: AIHumorTone = 'lucu_roasting'
): AIFinancialAnalysis {
  const { spendingData, assetsData } = pkg;
  const topCat = spendingData.categoriesBreakdown[0] || { category: 'Jajan Harian', amount: 0, percentage: 0 };
  const secondCat = spendingData.categoriesBreakdown[1] || { category: 'Gaya Hidup', amount: 0, percentage: 0 };

  const isSurplus = spendingData.netCashflow >= 0;
  const savingsRate = spendingData.savingsRate;
  const potentialSavings = Math.max(500_000, Math.round((spendingData.totalExpense * 0.15) / 50000) * 50000);

  // Evaluasi aset
  const cashAssets = assetsData.assetsList.filter((a) => a.category === 'cash_equivalents');
  const totalCash = cashAssets.reduce((s, a) => s + a.currentValue, 0);
  const investmentAssets = assetsData.assetsList.filter(
    (a) => a.category === 'capital_market' || a.category === 'crypto_gold'
  );
  const totalInvest = investmentAssets.reduce((s, a) => s + a.currentValue, 0);
  const propertyAssets = assetsData.assetsList.filter((a) => a.category === 'real_estate');
  const totalProperty = propertyAssets.reduce((s, a) => s + a.currentValue, 0);

  // Funny title based on cashflow
  let funnyTitle = 'Diagnosa Finansial: Sindrom Dompet Koma Akibat Self-Reward Berkedok Kebutuhan';
  let healthRating = 'Waspada: Dompet Kena Mental';
  let memeQuote = 'Gaji cuma numpang lewat say hello, lalu pamit dijemput tagihan dan jajan estetik.';

  if (isSurplus && savingsRate >= 25) {
    funnyTitle = 'Status Elit: Mode Calon Sultan Bijak (Dompet Sehat Walafiat)';
    healthRating = 'Sangat Sehat: Siap Jadi Juragan';
    memeQuote = 'Nongkrong tetap asyik, tapi portofolio investasi diam-diam beranak pinak!';
  } else if (isSurplus) {
    funnyTitle = 'Status Stabil: Hidup Aman Tentram tapi Rawan Tergoda Flash Sale';
    healthRating = 'Sehat Terkendali: Jaga Jarak dari Promo';
    memeQuote = 'Aman dari defisit, tapi jangan lengah pas jam 2 pagi liat keranjang e-commerce!';
  } else {
    funnyTitle = 'Peringatan Darurat: Arus Kas Defisit, Dompet Minta Tolong ke UGD!';
    healthRating = 'Kritis: Perlu Tobat Pengeluaran';
    memeQuote = 'Self-reward tiap hari, pas tanggal tua makannya kuah mie instan.';
  }

  // Build Asset Management Advice
  const assetAdvice: AIFinancialAnalysis['assetManagementAdvice'] = [];

  // Advice 1: Kas Likuid & Dana Darurat
  if (totalCash > 50_000_000) {
    assetAdvice.push({
      assetCategory: 'Kas Likuid (Rekening & Deposito)',
      currentCondition: `Memiliki kas sebesar Rp ${totalCash.toLocaleString('id-ID')} di tabungan/deposito.`,
      humorousTake: 'Uang tunaimu lagi tidur nyenyak di rekening biasa, santai banget kayak gak takut digerogoti inflasi!',
      smartStrategy: 'Sisakan 3-6 bulan pengeluaran untuk Dana Darurat murni, lalu alihkan kelebihan kas ke Reksadana Pasar Uang (RDPU) atau SBN ORI/SR dengan imbal hasil 6% per tahun bebas pajak admin.',
      potentialImpact: `Potensi passive income tambahan ~Rp ${Math.round((totalCash * 0.05) / 12).toLocaleString('id-ID')}/bulan.`,
    });
  } else {
    assetAdvice.push({
      assetCategory: 'Kas Likuid & Ketahanan Dana Darurat',
      currentCondition: `Kas likuid tercatat Rp ${totalCash.toLocaleString('id-ID')}.`,
      humorousTake: 'Ketahanan kasmu masih tipis kayak tisu kena kuah bakso, jangan sampai ada ban bocor bikin panik!',
      smartStrategy: 'Targetkan minimal 3x pengeluaran bulanan aman di instrumen likuid sebelum gaspol ke aset spekulatif.',
      potentialImpact: 'Ketahanan finansial anti-panik saat krisis tak terduga.',
    });
  }

  // Advice 2: Pasar Modal & Investasi
  if (totalInvest > 0) {
    assetAdvice.push({
      assetCategory: 'Pasar Modal (Saham, Reksadana & Emas)',
      currentCondition: `Akumulasi portofolio investasi tercatat Rp ${totalInvest.toLocaleString('id-ID')}.`,
      humorousTake: 'Keren nih udah punya portofolio, tapi jangan panik sell pas bursa lagi diskon ya!',
      smartStrategy: 'Gunakan metode Dollar Cost Averaging (DCA) otomatis tiap tanggal gajian. Alokasikan hasil penghematan belanja ke saham bluechip pembagi dividen rutin atau reksadana indeks.',
      potentialImpact: 'Mempercepat tercapainya kebebasan finansial (Financial Freedom) 3 tahun lebih awal.',
    });
  } else {
    assetAdvice.push({
      assetCategory: 'Pasar Modal (Belum Ada Alokasi)',
      currentCondition: 'Belum ada aset investasi terdaftar di portofolio.',
      humorousTake: 'Gak mau uangmu kerja sendiri? Masa iya cuma kamu yang lembur banting tulang tiap hari?',
      smartStrategy: 'Mulai investasi mikro dari Rp 100.000 ke reksadana indeks atau emas batangan untuk melatih otot menabung aset produktif.',
      potentialImpact: 'Melindungi nilai kekayaan dari devaluasi mata uang jangka panjang.',
    });
  }

  // Advice 3: Properti & Hutang
  if (assetsData.totalLiabilities > 0) {
    const totalCicilan = assetsData.liabilitiesList.reduce((s, l) => s + l.monthlyPayment, 0);
    assetAdvice.push({
      assetCategory: 'Optimasi Hutang & Aset Properti',
      currentCondition: `Total pinjaman tercatat Rp ${assetsData.totalLiabilities.toLocaleString('id-ID')} dengan beban cicilan Rp ${totalCicilan.toLocaleString('id-ID')}/bln.`,
      humorousTake: 'Cicilan setia menemani awal bulan kayak lirik lagu galau. Yuk bikin jadwal pelunasan dipercepat!',
      smartStrategy: 'Terapkan metode Debt Snowball (lunasi hutang bunga tertinggi terlebih dahulu). Manfaatkan bonus atau THR untuk memotong pokok pinjaman, bukan nambah cicilan baru.',
      potentialImpact: `Menghemat jutaan rupiah bunga pinjaman dan melegakan cashflow bulanan.`,
    });
  } else if (totalProperty > 0) {
    assetAdvice.push({
      assetCategory: 'Aset Properti & Riil',
      currentCondition: `Nilai properti Anda mencapai Rp ${totalProperty.toLocaleString('id-ID')}.`,
      humorousTake: 'Status pemilik tanah/properti sudah aman, tinggal pastikan aset ini gak jadi beban biaya perawatan nganggur.',
      smartStrategy: 'Jika ada properti menganggur, sewakan secara tahunan atau bulanan untuk menciptakan pasif income rutin pendukung cashflow.',
      potentialImpact: 'Menambah yield tahunan 4-6% dari nilai pasar properti.',
    });
  }

  return {
    funnyTitle,
    humorTone,
    healthRating,
    financialMemeQuote: memeQuote,
    executiveSummary: `Halo Bosku! Berdasarkan pembacaan data transaksi dan asetmu: Total pengeluaran bulan ini tembus Rp ${spendingData.totalExpense.toLocaleString('id-ID')} dengan jawara pos terboros dipegang oleh "${topCat.category}" (${topCat.percentage.toFixed(0)}%). Cashflow-mu saat ini berstatus ${isSurplus ? 'surplus tipis-tipis' : 'defisit megap-megap'}, sementara kekayaan bersihmu berdiri gagah di angka Rp ${assetsData.netWorth.toLocaleString('id-ID')}. Ayo kita beresin bocor alusnya biar asetmu makin gemuk!`,
    spendingInsights: [
      {
        title: `Dominasi Pengeluaran: ${topCat.category}`,
        roastOrJoke: `Pos "${topCat.category}" nyedot ${topCat.percentage.toFixed(1)}% dari seluruh arus kas keluarmu. Ini pengeluaran kebutuhan apa pelampiasan stres?`,
        observation: `Tercatat Rp ${topCat.amount.toLocaleString('id-ID')} dialokasikan ke pos ini dalam ${topCat.transactionCount} kali transaksi.`,
        actionableAdvice: `Coba batasi jatah "${topCat.category}" maksimal 25% dari total pengeluaran dengan teknik amplop kas digital.`,
      },
      {
        title: 'Bocor Alus: Transaksi Mikro Frekuensi Tinggi',
        roastOrJoke: 'Beli kopi 30 ribu, jajan camilan 25 ribu, ongkir 15 ribu. Berasa murah per transaksi, pas ditotal sebulan bisa buat beli emas batangan!',
        observation: 'Frekuensi transaksi kecil harian berkontribusi hingga 20% dari total pengeluaran tanpa disadari.',
        actionableAdvice: 'Gunakan widget 1-Click Quick Logging tiap kali transaksi mikro agar otak sadar sebelum saldo lenyap.',
      },
    ],
    assetManagementAdvice: assetAdvice,
    flaggedLeaks: [
      {
        category: topCat.category,
        spentAmount: topCat.amount,
        funnyReason: `Mencakup porsi jumbo (${topCat.percentage.toFixed(1)}%). Kalau gak direm, bisa-bisa dompet duluan yang pensiun dini!`,
        urgency: topCat.percentage > 35 ? 'Tinggi (Darurat)' : 'Sedang (Rem Dikit)',
      },
      {
        category: secondCat.category,
        spentAmount: secondCat.amount,
        funnyReason: `Pesaing berat pos pertama dengan nilai Rp ${secondCat.amount.toLocaleString('id-ID')}. Banyak pengeluaran impulsif berkedok kebutuhan mendesak.`,
        urgency: 'Sedang (Rem Dikit)',
      },
    ],
    savingAndInvestmentHacks: [
      {
        title: 'Aturan 24 Jam Anti Khilaf Checkout',
        actionPlan: 'Tahan barang di wishlist e-commerce selama 24 jam. Biasanya besok paginya udah lupa dan gak kepengen lagi!',
        estimatedMonthlyImpact: Math.round(potentialSavings * 0.4),
        funDifficulty: 'Semudah Rebahan',
      },
      {
        title: 'Pindahkan Kas Menganggur ke RDPU / SBN',
        actionPlan: 'Pindahkan saldo kas berlebih di luar dana darurat ke Reksadana Pasar Uang atau Obligasi Negara.',
        estimatedMonthlyImpact: Math.round((totalCash * 0.05) / 12),
        funDifficulty: 'Butuh Niat Sedikit',
      },
      {
        title: 'Meal Prep & Kurangi Nongkrong Estetik',
        actionPlan: 'Bawa bekal kopi tumbler dan makan siang 2 hari seminggu. Uang hematnya langsung dibelikan saham bluechip!',
        estimatedMonthlyImpact: Math.round(potentialSavings * 0.35),
        funDifficulty: 'Perlu Puasa Khilaf',
      },
    ],
    totalPotentialOptimization: potentialSavings + Math.round((totalCash * 0.05) / 12),
    tobatSteps: [
      'Buka tab Anggaran dan pasang rem (plafon limit) untuk pos paling boros sekarang juga.',
      'Sisihkan minimal 15-20% pemasukan di awal bulan (Pay Yourself First), jangan nunggu sisa.',
      'Tinjau kembali langganan digital bulanan yang gak pernah ditonton.',
      'Top-up aset investasi (saham/reksadana/emas) dengan uang hasil penghematan minggu ini.',
    ],
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Fallback heuristik spending (Legacy)
 */
function generateHeuristicFallbackAnalysis(payload: SpendingDataPackage): AISpendingAnalysis {
  const topCat = payload.categoriesBreakdown[0] || { category: 'Kebutuhan Harian', amount: 0, percentage: 0 };
  const secondCat = payload.categoriesBreakdown[1] || { category: 'Makan & Transport', amount: 0, percentage: 0 };
  const potentialSavings = Math.round((payload.totalExpense * 0.12) / 10000) * 10000;

  return {
    executiveSummary: `Total pengeluaran tercatat sebesar Rp ${payload.totalExpense.toLocaleString(
      'id-ID'
    )} dengan rasio tabungan ${payload.savingsRate.toFixed(1)}%. Alokasi terbesar didominasi oleh ${topCat.category} (${topCat.percentage.toFixed(0)}%) dan ${secondCat.category} (${secondCat.percentage.toFixed(0)}%). Cashflow Anda berada dalam kondisi ${payload.netCashflow >= 0 ? 'surplus positif' : 'defisit yang perlu ditata'}.`,
    healthRating: payload.savingsRate >= 20 ? 'Sehat & Terkendali' : payload.savingsRate >= 10 ? 'Cukup Waspada' : 'Perlu Perbaikan Ketat',
    spendingPatterns: [
      {
        title: 'Konsentrasi Pengeluaran Utama',
        observation: `Sebesar ${(topCat.percentage + secondCat.percentage).toFixed(0)}% dari seluruh arus kas keluar terpusat pada dua pos: ${topCat.category} dan ${secondCat.category}.`,
        impact: 'Fluktuasi pada kedua kategori ini memiliki dampak tercepat terhadap nilai surplus tabungan bulanan.',
      },
      {
        title: 'Frekuensi Belanja Harian',
        observation: `Terdeteksi transaksi rutin frekuensi tinggi pada belanja makan dan transportasi harian.`,
        impact: 'Pos mikro harian (bocor halus) jika tidak dibatasi dapat mengikis hingga 15% dari total gaji bulanan.',
      },
    ],
    flaggedCategories: [
      {
        category: topCat.category,
        spentAmount: topCat.amount,
        reason: `Mencakup ${topCat.percentage.toFixed(1)}% dari total pengeluaran bulanan. Evaluasi kembali apakah terdapat opsi substitusi yang lebih efisien.`,
        urgency: topCat.percentage > 40 ? 'Tinggi' : 'Sedang',
      },
    ],
    savingRecommendations: [
      {
        title: 'Terapkan Aturan 24 Jam untuk Belanja Keinginan',
        category: 'Gaya Hidup & Belanja',
        actionPlan: 'Tunda setiap pembelian non-esensial selama minimal 24 jam untuk meredam belanja impulsif.',
        estimatedMonthlySavings: Math.round(potentialSavings * 0.45),
        effortLevel: 'Mudah',
      },
      {
        title: 'Meal Prep & Optimasi Transportasi',
        category: 'Makan & Transport',
        actionPlan: 'Siapkan bekal kopi/makan siang 3 hari seminggu dan manfaatkan langganan transportasi publik hemat.',
        estimatedMonthlySavings: Math.round(potentialSavings * 0.35),
        effortLevel: 'Menengah',
      },
      {
        title: 'Audit Langganan Digital & Utilitas',
        category: 'Utilitas & Tagihan',
        actionPlan: 'Hentikan layanan streaming atau aplikasi gym/membership yang tidak aktif digunakan dalam 30 hari terakhir.',
        estimatedMonthlySavings: Math.round(potentialSavings * 0.2),
        effortLevel: 'Mudah',
      },
    ],
    potentialMonthlySavingsTotal: potentialSavings,
    actionableNextSteps: [
      'Alokasikan tabungan di awal bulan (pay yourself first) minimal 20% sebelum belanja.',
      'Tetapkan batas harian belanja maksimal di widget kalender kas.',
      'Cek kembali tagihan kartu kredit atau paylater sebelum tanggal cetak billing.',
    ],
    generatedAt: new Date().toISOString(),
  };
}
