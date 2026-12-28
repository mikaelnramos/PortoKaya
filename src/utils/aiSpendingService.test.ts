import test from 'node:test';
import assert from 'node:assert';
import { prepareSpendingPayload } from './aiSpendingService.ts';
import { Transaction, MonthlyBudget } from '../types/wealth.ts';

test('prepareSpendingPayload correctly aggregates expenses, calculates net cashflow and savings rate', () => {
  const sampleTransactions: Transaction[] = [
    {
      id: 'tx-1',
      date: '2026-03-01',
      type: 'income',
      amount: 25000000,
      category: 'Gaji Bulanan',
      description: 'Gaji Pokok & Tunjangan',
    },
    {
      id: 'tx-2',
      date: '2026-03-02',
      type: 'expense',
      amount: 3500000,
      category: 'Kebutuhan Pokok & Belanja',
      description: 'Belanja Bulanan Supermarket',
    },
    {
      id: 'tx-3',
      date: '2026-03-03',
      type: 'expense',
      amount: 1500000,
      category: 'Makan & Transport',
      description: 'Transport & Makan Siang',
    },
  ];

  const sampleBudgets: MonthlyBudget[] = [
    {
      id: 'b-1',
      monthKey: '2026-03',
      category: 'Kebutuhan Pokok & Belanja',
      allocatedAmount: 4000000,
    },
  ];

  const payload = prepareSpendingPayload(sampleTransactions, sampleBudgets, 'Maret 2026');

  assert.strictEqual(payload.totalIncome, 25000000);
  assert.strictEqual(payload.totalExpense, 5000000);
  assert.strictEqual(payload.netCashflow, 20000000);
  assert.strictEqual(payload.savingsRate, 80); // (20jt / 25jt) * 100 = 80%

  assert.strictEqual(payload.categoriesBreakdown.length, 2);
  assert.strictEqual(payload.categoriesBreakdown[0].category, 'Kebutuhan Pokok & Belanja');
  assert.strictEqual(payload.categoriesBreakdown[0].amount, 3500000);
  assert.strictEqual(payload.categoriesBreakdown[0].percentage, 70);

  assert.strictEqual(payload.budgetsComparison?.[0].category, 'Kebutuhan Pokok & Belanja');
  assert.strictEqual(payload.budgetsComparison?.[0].spent, 3500000);
  assert.strictEqual(payload.budgetsComparison?.[0].isOverBudget, false);
});

test('prepareComprehensiveFinancialPayload packages assets, liabilities, and transactions correctly', async () => {
  const { prepareComprehensiveFinancialPayload, generateHeuristicFunnyFinancialAnalysis } = await import('./aiSpendingService.ts');
  const sampleTransactions: Transaction[] = [
    { id: 'tx-1', date: '2026-03-01', type: 'income', amount: 30000000, category: 'Gaji Bulanan', description: 'Gaji' },
    { id: 'tx-2', date: '2026-03-02', type: 'expense', amount: 5000000, category: 'Hiburan & Liburan', description: 'Tiket Konser' },
  ];
  const sampleAssets = [
    { id: 'a1', name: 'BCA Giro', category: 'cash_equivalents' as const, type: 'financial' as const, currentValue: 200000000, acquisitionCost: 200000000, acquisitionDate: '2026-01-01', institutionOrLocation: 'Bank BCA', updatedAt: '2026-03-01' },
    { id: 'a2', name: 'BBCA', category: 'capital_market' as const, type: 'financial' as const, currentValue: 100000000, acquisitionCost: 80000000, acquisitionDate: '2026-01-01', institutionOrLocation: 'Stockbit', updatedAt: '2026-03-01' },
  ];
  const sampleLiabilities = [
    { id: 'l1', name: 'KPR Rumah', category: 'mortgage' as const, currentBalance: 400000000, originalAmount: 500000000, interestRateAnnual: 7, monthlyPayment: 4000000, lender: 'Bank BTN', dueDateDay: 10, termMonthsRemaining: 120, updatedAt: '2026-03-01' },
  ];

  const payload = prepareComprehensiveFinancialPayload(sampleTransactions, sampleAssets, sampleLiabilities, [], [], 'Bulan Berjalan');

  assert.strictEqual(payload.assetsData.totalAssets, 300000000);
  assert.strictEqual(payload.assetsData.totalLiabilities, 400000000);
  assert.strictEqual(payload.assetsData.netWorth, -100000000);

  // Test heuristic funny generator
  const analysis = generateHeuristicFunnyFinancialAnalysis(payload, 'lucu_roasting');
  assert.ok(analysis.funnyTitle.length > 0);
  assert.ok(analysis.financialMemeQuote.length > 0);
  assert.ok(analysis.spendingInsights.length > 0);
  assert.ok(analysis.assetManagementAdvice.length > 0);
  assert.ok(analysis.tobatSteps.length > 0);
  assert.strictEqual(analysis.humorTone, 'lucu_roasting');
});

test('buildFinancialGuruContext produces detailed Indonesian context string from portfolio data', async () => {
  const { buildFinancialGuruContext } = await import('./aiSpendingService.ts');
  const txs: Transaction[] = [
    { id: 't1', date: '2026-03-01', type: 'income', amount: 20000000, category: 'Gaji Bulanan', description: 'Gaji Maret' },
    { id: 't2', date: '2026-03-02', type: 'expense', amount: 2500000, category: 'Makan & Minum', description: 'Kopi & Makan' },
  ];
  const assets = [
    { id: 'a1', name: 'Tabungan BCA', category: 'cash_equivalents' as const, type: 'financial' as const, currentValue: 50000000, acquisitionCost: 50000000, acquisitionDate: '2026-01-01', institutionOrLocation: 'BCA', updatedAt: '2026-03-01' },
  ];
  const liabilities = [
    { id: 'l1', name: 'Cicilan Motor', category: 'vehicle_loan' as const, currentBalance: 10000000, originalAmount: 20000000, interestRateAnnual: 6, monthlyPayment: 1000000, lender: 'Adira', dueDateDay: 5, termMonthsRemaining: 10, updatedAt: '2026-03-01' },
  ];
  const budgets: MonthlyBudget[] = [
    { id: 'b1', monthKey: '2026-03', category: 'Makan & Minum', allocatedAmount: 2000000 },
  ];
  const goals = [
    { id: 'g1', title: 'Dana Darurat', category: 'savings' as const, targetAmount: 60000000, currentAmount: 50000000, deadlineDate: '2026-12-31', createdAt: '2026-01-01' },
  ];

  const context = buildFinancialGuruContext(txs, assets, liabilities, budgets, goals);

  assert.ok(context.includes('20.000.000'));
  assert.ok(context.includes('2.500.000'));
  assert.ok(context.includes('Makan & Minum'));
  assert.ok(context.includes('OVER'));
  assert.ok(context.includes('Tabungan BCA'));
  assert.ok(context.includes('Cicilan Motor'));
  assert.ok(context.includes('Dana Darurat'));
  assert.ok(context.includes('40.000.000'));
});
