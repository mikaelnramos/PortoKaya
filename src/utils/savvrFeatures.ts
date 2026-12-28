import { Transaction, TransactionType } from '../types/wealth';

export interface ParsedTransactionDraft {
  type: TransactionType;
  amount: number | null;
  category: string;
  description: string;
  sourceAccount?: string;
}

export interface NetWorthLevelInfo {
  level: number;
  title: string;
  minAmount: number;
  tagline: string;
}

export interface NetWorthLevelProgress {
  current: NetWorthLevelInfo;
  next: NetWorthLevelInfo | null;
  progressPercent: number;
  remainingToNext: number;
  allLevels: NetWorthLevelInfo[];
}

export interface Budget503020Result {
  monthlyIncome: number;
  paydayDay: number;
  needsBudget: number;
  wantsBudget: number;
  savingsBudget: number;
  spendableBudget: number;
  spentInCycle: number;
  remainingSpendable: number;
  daysUntilNextPayday: number;
  safeToSpendPerDay: number;
  cycleStartDate: string;
  nextPaydayDate: string;
  isOverBudget: boolean;
}

export interface WeeklyStreakDot {
  dateKey: string;
  label: string;
  fullLabel: string;
  logged: boolean;
  isToday: boolean;
  isFuture: boolean;
}

export const NET_WORTH_LEVELS: NetWorthLevelInfo[] = [
  { level: 1, title: 'Pemula', minAmount: 0, tagline: 'Langkah pertama membangun fondasi kekayaan' },
  { level: 2, title: 'Perintis', minAmount: 1_000_000, tagline: 'Tabungan jutaan pertama mulai terkumpul' },
  { level: 3, title: 'Penabung', minAmount: 5_000_000, tagline: 'Kebiasaan menabung mulai konsisten' },
  { level: 4, title: 'Pembangun', minAmount: 10_000_000, tagline: 'Modal awal dana darurat & investasi' },
  { level: 5, title: 'Pencapai', minAmount: 25_000_000, tagline: 'Posisi kas semakin aman & bertumbuh' },
  { level: 6, title: 'Ahli', minAmount: 50_000_000, tagline: 'Portofolio mulai terasa efek compounding' },
  { level: 7, title: 'Master', minAmount: 100_000_000, tagline: 'Milestone 100 juta pertama tercapai' },
  { level: 8, title: 'Legenda', minAmount: 500_000_000, tagline: 'Aset produktif bekerja lebih keras untukmu' },
  { level: 9, title: 'Juara', minAmount: 1_000_000_000, tagline: 'Resmi masuk klub kekayaan bersih miliaran' },
  { level: 10, title: 'Miliarder', minAmount: 10_000_000_000, tagline: 'Puncak kebebasan finansial & warisan keluarga' },
];

/**
 * Safe recursive-descent arithmetic evaluator (no eval / new Function).
 * Supports digits, decimal points, +, -, *, /, ×, ÷, and parentheses.
 */
export function evaluateArithmeticExpression(raw: string): number | null {
  if (!raw || typeof raw !== 'string') return null;

  const expr = raw
    .replace(/\s+/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/,/g, '.');

  if (!expr || !/^[0-9+\-*/().]+$/.test(expr)) {
    return null;
  }

  let pos = 0;

  function peek(): string {
    return expr[pos] || '';
  }

  function consume(): string {
    return expr[pos++] || '';
  }

  function parseNumber(): number | null {
    const start = pos;
    let hasDot = false;
    while (pos < expr.length) {
      const ch = peek();
      if (ch >= '0' && ch <= '9') {
        consume();
      } else if (ch === '.' && !hasDot) {
        hasDot = true;
        consume();
      } else {
        break;
      }
    }
    if (pos === start) return null;
    const str = expr.slice(start, pos);
    if (str === '.') return null;
    const num = Number(str);
    return Number.isFinite(num) ? num : null;
  }

  function parseFactor(): number | null {
    const ch = peek();
    if (ch === '+') {
      consume();
      return parseFactor();
    }
    if (ch === '-') {
      consume();
      const val = parseFactor();
      return val === null ? null : -val;
    }
    if (ch === '(') {
      consume();
      const val = parseExpr();
      if (val === null || peek() !== ')') return null;
      consume();
      return val;
    }
    return parseNumber();
  }

  function parseTerm(): number | null {
    let left = parseFactor();
    if (left === null) return null;
    while (pos < expr.length) {
      const op = peek();
      if (op !== '*' && op !== '/') break;
      consume();
      const right = parseFactor();
      if (right === null) return null;
      if (op === '/') {
        if (right === 0) return null;
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parseExpr(): number | null {
    let left = parseTerm();
    if (left === null) return null;
    while (pos < expr.length) {
      const op = peek();
      if (op !== '+' && op !== '-') break;
      consume();
      const right = parseTerm();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  const result = parseExpr();
  if (result === null || pos !== expr.length || !Number.isFinite(result)) {
    return null;
  }
  return Math.round(result);
}

/**
 * Parse natural Indonesian voice or quick text input into a structured transaction draft.
 * Examples:
 * - "makan siang 45 ribu" -> expense, 45000, Kebutuhan Pokok & Belanja
 * - "gajian masuk 8,5 juta" -> income, 8500000, Gaji & Bonus
 * - "bensin 50rb pakai e-wallet" -> expense, 50000, Transport & Bensin, sourceAccount: "E-Wallet"
 */
export function parseIndonesianTransactionText(input: string): ParsedTransactionDraft {
  const original = input.trim();
  const lower = original.toLowerCase();

  // 1. Extract amount (supports: "8,5 juta", "1.5 jt", "45 ribu", "50rb", "28k", "312.000", "25000")
  let amount: number | null = null;

  const multiplierPattern = /(\d+(?:[.,]\d+)?)\s*(miliar|milyar|juta|jt|ribu|rb|k)\b/i;
  const multMatch = lower.match(multiplierPattern);

  if (multMatch) {
    const numStr = multMatch[1].replace(',', '.');
    const base = parseFloat(numStr);
    const unit = multMatch[2].toLowerCase();
    if (Number.isFinite(base)) {
      if (unit === 'miliar' || unit === 'milyar') amount = Math.round(base * 1_000_000_000);
      else if (unit === 'juta' || unit === 'jt') amount = Math.round(base * 1_000_000);
      else if (unit === 'ribu' || unit === 'rb' || unit === 'k') amount = Math.round(base * 1_000);
    }
  } else {
    // Match plain Indonesian formatted numbers like "312.000" or "1.500.000" or "45000"
    const plainMatch = lower.match(/(?:rp\.?\s*)?(\d{1,3}(?:\.\d{3})+|\d{4,})/i);
    if (plainMatch) {
      const digits = plainMatch[1].replace(/\./g, '');
      const parsed = parseInt(digits, 10);
      if (Number.isFinite(parsed) && parsed > 0) amount = parsed;
    } else {
      const smallMatch = lower.match(/\b(\d{1,3})\b/);
      if (smallMatch) {
        const parsed = parseInt(smallMatch[1], 10);
        if (Number.isFinite(parsed) && parsed > 0) amount = parsed;
      }
    }
  }

  // 2. Detect transaction type
  let type: TransactionType = 'expense';
  if (/(gaji|gajian|bonus|thr|dividen|kupon|sewa masuk|pemasukan|income|transfer masuk|komisi|freelance|honor|profit)/.test(lower)) {
    type = 'income';
  } else if (/(cicilan|angsuran|bayar kpr|bayar kkb|pelunasan|kartu kredit|bayar hutang|bayar utang)/.test(lower)) {
    type = 'debt_payment';
  } else if (/(beli saham|nabung saham|beli emas|top up deposito|reksadana|beli kripto|beli crypto|investasi|invest)/.test(lower)) {
    type = 'asset_buy';
  } else if (/(jual saham|jual emas|cairkan|pencairan deposito|likuidasi)/.test(lower)) {
    type = 'asset_sell';
  }

  // 3. Detect category matching AddTransactionModal options
  let category = 'Kebutuhan Pokok & Belanja';
  if (type === 'income') {
    if (/(gaji|gajian|bonus|thr)/.test(lower)) category = 'Gaji & Bonus';
    else if (/(sewa|kos|kontrakan)/.test(lower)) category = 'Hasil Sewa Properti';
    else if (/(dividen)/.test(lower)) category = 'Dividen Saham';
    else if (/(kupon|sbn|obligasi|ori|sukuk)/.test(lower)) category = 'Kupon Obligasi SBN';
    else if (/(bisnis|freelance|proyek|project|komisi|honor|jualan)/.test(lower)) category = 'Bisnis & Freelance';
    else category = 'Lainnya';
  } else if (type === 'debt_payment') {
    if (/(kpr|rumah)/.test(lower)) category = 'Cicilan KPR Rumah';
    else if (/(mobil|kkb|motor)/.test(lower)) category = 'Cicilan Mobil KKB';
    else if (/(kartu kredit|cc\b)/.test(lower)) category = 'Pelunasan Kartu Kredit';
    else category = 'Pinjaman Pribadi';
  } else if (type === 'asset_buy') {
    if (/(saham|ihsg)/.test(lower)) category = 'Investasi Saham IHSG';
    else if (/(reksadana|bibit|rdpu)/.test(lower)) category = 'Reksadana Indeks';
    else if (/(emas|antam|logam mulia)/.test(lower)) category = 'Emas Batangan Antam';
    else if (/(kripto|crypto|btc|bitcoin|eth)/.test(lower)) category = 'Aset Kripto';
    else if (/(deposito)/.test(lower)) category = 'Top Up Deposito';
    else category = 'Investasi Saham IHSG';
  } else if (type === 'asset_sell') {
    if (/(saham)/.test(lower)) category = 'Likuidasi Saham';
    else if (/(reksadana)/.test(lower)) category = 'Pencairan Reksadana';
    else if (/(emas)/.test(lower)) category = 'Penjualan Emas';
    else category = 'Pencairan Deposito';
  } else {
    if (/(listrik|pln|air|pdam|wifi|internet|pulsa|paket data|telkom|indihome)/.test(lower)) {
      category = 'Utilitas & Listrik';
    } else if (/(sekolah|kuliah|buku|kursus|les|spp|pendidikan|anak)/.test(lower)) {
      category = 'Pendidikan & Anak';
    } else if (/(bensin|bbm|pertalite|pertamax|ojol|gojek|grab|tol|parkir|kereta|mrt|bus|transjakarta|transport)/.test(lower)) {
      category = 'Transport & Bensin';
    } else if (/(obat|dokter|rumah sakit|rs\b|klinik|asuransi|bpjs|vitamin|kesehatan)/.test(lower)) {
      category = 'Kesehatan & Asuransi';
    } else if (/(nonton|bioskop|liburan|hotel|tiket|game|hiburan|netflix|spotify|konser)/.test(lower)) {
      category = 'Hiburan & Liburan';
    } else if (/(pajak|stnk|pbb|legal|notaris)/.test(lower)) {
      category = 'Pajak & Legal';
    } else {
      category = 'Kebutuhan Pokok & Belanja';
    }
  }

  // 4. Detect source account if mentioned
  let sourceAccount: string | undefined;
  if (/(bca)/.test(lower)) sourceAccount = 'BCA Prioritas';
  else if (/(mandiri|livin)/.test(lower)) sourceAccount = 'Bank Mandiri';
  else if (/(bni)/.test(lower)) sourceAccount = 'BNI';
  else if (/(bri|brimo)/.test(lower)) sourceAccount = 'BRI';
  else if (/(jago)/.test(lower)) sourceAccount = 'Bank Jago';
  else if (/(jenius)/.test(lower)) sourceAccount = 'Jenius';
  else if (/(gopay|ovo|dana|shopeepay|e-wallet|ewallet|qris)/.test(lower)) sourceAccount = 'E-Wallet';
  else if (/(tunai|cash|dompet)/.test(lower)) sourceAccount = 'Dompet / Kas Tunai';

  // 5. Build clean description by stripping trailing account phrase and raw amount
  let cleaned = original
    .replace(/\b(?:pakai|pake|via|dari|lewat|dengan)\s+(?:e-?wallet|gopay|ovo|dana|shopeepay|qris|bca|mandiri|bni|bri|jago|jenius|tunai|cash|dompet)\b/gi, '')
    .replace(/(?:rp\.?\s*)?\d+(?:[.,]\d+)?\s*(?:miliar|milyar|juta|jt|ribu|rb|k)\b/gi, '')
    .replace(/(?:rp\.?\s*)?\d{1,3}(?:\.\d{3})+/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    cleaned = original;
  } else {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  return {
    type,
    amount,
    category,
    description: cleaned,
    sourceAccount,
  };
}

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function clampDayToMonth(year: number, monthIndex: number, day: number): number {
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  return Math.max(1, Math.min(day, lastDay));
}

/**
 * Calculate 50/30/20 budget breakdown & Safe-to-Spend daily allowance based on payday cycle.
 */
export function calculate503020Budget(
  monthlyIncome: number,
  paydayDay: number,
  today: Date = new Date(),
  spentInCycle: number = 0
): Budget503020Result {
  const safeIncome = Math.max(0, Math.round(monthlyIncome || 0));
  const clampedPayday = Math.max(1, Math.min(31, Math.round(paydayDay || 25)));
  const safeSpent = Math.max(0, Math.round(spentInCycle || 0));

  const needsBudget = Math.round(safeIncome * 0.5);
  const wantsBudget = Math.round(safeIncome * 0.3);
  const savingsBudget = Math.max(0, safeIncome - needsBudget - wantsBudget);
  const spendableBudget = needsBudget + wantsBudget;

  const normalizedToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const currentYear = normalizedToday.getFullYear();
  const currentMonth = normalizedToday.getMonth();

  const paydayThisMonth = clampDayToMonth(currentYear, currentMonth, clampedPayday);
  let cycleStart: Date;
  let nextPayday: Date;

  if (normalizedToday.getDate() >= paydayThisMonth) {
    cycleStart = new Date(currentYear, currentMonth, paydayThisMonth);
    const nextMonthDay = clampDayToMonth(currentYear, currentMonth + 1, clampedPayday);
    nextPayday = new Date(currentYear, currentMonth + 1, nextMonthDay);
  } else {
    const prevMonthDay = clampDayToMonth(currentYear, currentMonth - 1, clampedPayday);
    cycleStart = new Date(currentYear, currentMonth - 1, prevMonthDay);
    nextPayday = new Date(currentYear, currentMonth, paydayThisMonth);
  }

  const msPerDay = 24 * 60 * 60 * 1000;
  const daysUntilNextPayday = Math.max(
    1,
    Math.round((nextPayday.getTime() - normalizedToday.getTime()) / msPerDay)
  );

  const remainingSpendable = spendableBudget - safeSpent;
  const safeToSpendPerDay = Math.max(0, Math.floor(remainingSpendable / daysUntilNextPayday));

  return {
    monthlyIncome: safeIncome,
    paydayDay: clampedPayday,
    needsBudget,
    wantsBudget,
    savingsBudget,
    spendableBudget,
    spentInCycle: safeSpent,
    remainingSpendable,
    daysUntilNextPayday,
    safeToSpendPerDay,
    cycleStartDate: formatDateKey(cycleStart),
    nextPaydayDate: formatDateKey(nextPayday),
    isOverBudget: remainingSpendable < 0,
  };
}

/**
 * Determine current Net Worth Level (Lv.1 Pemula .. Lv.10 Miliarder).
 */
export function getNetWorthLevel(netWorth: number): NetWorthLevelProgress {
  const safeNetWorth = Number.isFinite(netWorth) ? netWorth : 0;
  let currentIndex = 0;

  for (let i = NET_WORTH_LEVELS.length - 1; i >= 0; i--) {
    if (safeNetWorth >= NET_WORTH_LEVELS[i].minAmount) {
      currentIndex = i;
      break;
    }
  }

  const current = NET_WORTH_LEVELS[currentIndex];
  const next = currentIndex < NET_WORTH_LEVELS.length - 1 ? NET_WORTH_LEVELS[currentIndex + 1] : null;

  if (!next) {
    return {
      current,
      next: null,
      progressPercent: 100,
      remainingToNext: 0,
      allLevels: NET_WORTH_LEVELS,
    };
  }

  const span = next.minAmount - current.minAmount;
  const gained = Math.max(0, safeNetWorth - current.minAmount);
  const progressPercent = span > 0 ? Math.min(100, Math.max(0, (gained / span) * 100)) : 0;
  const remainingToNext = Math.max(0, next.minAmount - safeNetWorth);

  return {
    current,
    next,
    progressPercent,
    remainingToNext,
    allLevels: NET_WORTH_LEVELS,
  };
}

/**
 * Build 7-day weekly streak dots (Senin .. Minggu of the week containing `today`).
 */
export function getWeeklyStreakDots(
  transactions: Transaction[],
  today: Date = new Date()
): WeeklyStreakDot[] {
  const labels = [
    { short: 'S', full: 'Senin' },
    { short: 'S', full: 'Selasa' },
    { short: 'R', full: 'Rabu' },
    { short: 'K', full: 'Kamis' },
    { short: 'J', full: 'Jumat' },
    { short: 'S', full: 'Sabtu' },
    { short: 'M', full: 'Minggu' },
  ];

  const loggedDates = new Set(transactions.map((t) => t.date));
  const normalizedToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayKey = formatDateKey(normalizedToday);

  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const dayOffsetFromMonday = (normalizedToday.getDay() + 6) % 7;
  const monday = new Date(normalizedToday);
  monday.setDate(normalizedToday.getDate() - dayOffsetFromMonday);

  return labels.map((meta, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const key = formatDateKey(d);
    return {
      dateKey: key,
      label: meta.short,
      fullLabel: meta.full,
      logged: loggedDates.has(key),
      isToday: key === todayKey,
      isFuture: d.getTime() > normalizedToday.getTime(),
    };
  });
}

function escapeCSVCell(value: string | number | undefined): string {
  const str = value === undefined || value === null ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generate RFC-4180 CSV string with UTF-8 BOM for Excel compatibility.
 */
export function generateTransactionsCSV(transactions: Transaction[]): string {
  const headers = ['Tanggal', 'Jenis', 'Kategori', 'Deskripsi', 'Rekening / Sumber', 'Nominal (IDR)'];
  const rows = transactions.map((t) => [
    escapeCSVCell(t.date),
    escapeCSVCell(t.type),
    escapeCSVCell(t.category),
    escapeCSVCell(t.description),
    escapeCSVCell(t.sourceAccount || ''),
    escapeCSVCell(t.amount),
  ]);

  return '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
}
