import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatIDR,
  calculateAssetTotals,
  calculateLiabilityTotals,
  calculateNetWorth,
  calculateMonthlyCashflow,
  buildComprehensiveBalanceSheet,
  evaluateFinancialHealth,
} from './wealthCalculations';
import { Asset, Liability, Transaction } from '../types/wealth';

test('formatIDR formats numbers correctly in full and compact mode', () => {
  assert.equal(formatIDR(1500000), 'Rp 1.500.000');
  assert.equal(formatIDR(2500000000, true), 'Rp 2,5 M');
  assert.equal(formatIDR(45000000, true), 'Rp 45 Jt');
  assert.equal(formatIDR(0), 'Rp 0');
});

test('calculateAssetTotals aggregates financial vs real property assets properly', () => {
  const dummyAssets: Asset[] = [
    {
      id: '1',
      name: 'Rekening BCA',
      category: 'cash_equivalents',
      type: 'financial',
      currentValue: 50_000_000,
      acquisitionCost: 50_000_000,
      acquisitionDate: '2024-01-01',
      institutionOrLocation: 'BCA',
      updatedAt: '2026-03-01',
    },
    {
      id: '2',
      name: 'Saham IHSG',
      category: 'capital_market',
      type: 'financial',
      currentValue: 150_000_000,
      acquisitionCost: 120_000_000,
      acquisitionDate: '2024-02-01',
      institutionOrLocation: 'Stockbit',
      updatedAt: '2026-03-01',
    },
    {
      id: '3',
      name: 'Rumah BSD',
      category: 'real_estate',
      type: 'property',
      currentValue: 1_200_000_000,
      acquisitionCost: 1_000_000_000,
      acquisitionDate: '2023-01-01',
      institutionOrLocation: 'BSD City',
      monthlyIncomeYield: 0,
      updatedAt: '2026-03-01',
    },
  ];

  const totals = calculateAssetTotals(dummyAssets);
  assert.equal(totals.cashAndEquivalents, 50_000_000);
  assert.equal(totals.capitalMarket, 150_000_000);
  assert.equal(totals.totalFinancialAssets, 200_000_000);
  assert.equal(totals.realEstate, 1_200_000_000);
  assert.equal(totals.totalRealAssets, 1_200_000_000);
  assert.equal(totals.totalAssets, 1_400_000_000);
});

test('calculateLiabilityTotals separates short term and long term debt', () => {
  const dummyLiabilities: Liability[] = [
    {
      id: 'kpr-1',
      name: 'KPR Rumah BSD',
      category: 'mortgage',
      currentBalance: 400_000_000,
      originalAmount: 600_000_000,
      interestRateAnnual: 7.5,
      monthlyPayment: 5_500_000,
      lender: 'BCA KPR',
      dueDateDay: 10,
      termMonthsRemaining: 84, // > 12 bulan -> Long term
      updatedAt: '2026-03-01',
    },
    {
      id: 'cc-1',
      name: 'Kartu Kredit',
      category: 'credit_card',
      currentBalance: 8_000_000,
      originalAmount: 8_000_000,
      interestRateAnnual: 21,
      monthlyPayment: 8_000_000,
      lender: 'BCA Card',
      dueDateDay: 20,
      termMonthsRemaining: 1, // <= 12 bulan -> Short term
      updatedAt: '2026-03-01',
    },
  ];

  const totals = calculateLiabilityTotals(dummyLiabilities);
  assert.equal(totals.shortTermLiabilities, 8_000_000);
  assert.equal(totals.longTermLiabilities, 400_000_000);
  assert.equal(totals.totalLiabilities, 408_000_000);
  assert.equal(totals.totalMonthlyPayments, 13_500_000);
});

test('calculateNetWorth satisfies Accounting Equation: NetWorth = TotalAssets - TotalLiabilities', () => {
  const dummyAssets: Asset[] = [
    {
      id: '1',
      name: 'Aset Total',
      category: 'real_estate',
      type: 'property',
      currentValue: 1_000_000_000,
      acquisitionCost: 900_000_000,
      acquisitionDate: '2022-01-01',
      institutionOrLocation: 'Jakarta',
      updatedAt: '2026-03-01',
    },
  ];
  const dummyLiabilities: Liability[] = [
    {
      id: '1',
      name: 'Hutang',
      category: 'mortgage',
      currentBalance: 300_000_000,
      originalAmount: 500_000_000,
      interestRateAnnual: 8,
      monthlyPayment: 4_000_000,
      lender: 'Bank',
      dueDateDay: 5,
      termMonthsRemaining: 60,
      updatedAt: '2026-03-01',
    },
  ];

  const netWorth = calculateNetWorth(dummyAssets, dummyLiabilities);
  assert.equal(netWorth, 700_000_000);
});

test('calculateMonthlyCashflow computes income, expenses and savings rate accurately', () => {
  const dummyTransactions: Transaction[] = [
    {
      id: 't1',
      date: '2026-03-05',
      type: 'income',
      amount: 35_000_000,
      category: 'Gaji Bulanan',
      description: 'Gaji Pokok & Tunjangan',
    },
    {
      id: 't2',
      date: '2026-03-10',
      type: 'expense',
      amount: 14_000_000,
      category: 'Kebutuhan Rumah Tangga',
      description: 'Belanja Bulanan & Utilitas',
    },
    {
      id: 't3',
      date: '2026-03-15',
      type: 'debt_payment',
      amount: 7_000_000,
      category: 'Cicilan KPR',
      description: 'Bayar Cicilan Rumah',
    },
    // Other month
    {
      id: 't4',
      date: '2026-02-28',
      type: 'income',
      amount: 50_000_000,
      category: 'Bonus',
      description: 'Bonus tahunan',
    },
  ];

  const cashflow = calculateMonthlyCashflow(dummyTransactions, '2026-03');
  assert.equal(cashflow.totalIncome, 35_000_000);
  assert.equal(cashflow.totalExpense, 21_000_000); // 14jt + 7jt
  assert.equal(cashflow.monthlySurplus, 14_000_000);
  assert.equal(Math.round(cashflow.savingsRate), 40); // 14 / 35 = 40%
});

test('buildComprehensiveBalanceSheet and evaluateFinancialHealth produce valid metrics', () => {
  const dummyAssets: Asset[] = [
    {
      id: '1',
      name: 'Kas Tabungan',
      category: 'cash_equivalents',
      type: 'financial',
      currentValue: 100_000_000,
      acquisitionCost: 100_000_000,
      acquisitionDate: '2025-01-01',
      institutionOrLocation: 'Bank BCA',
      updatedAt: '2026-03-01',
    },
    {
      id: '2',
      name: 'Apartemen Sewa',
      category: 'real_estate',
      type: 'property',
      currentValue: 600_000_000,
      acquisitionCost: 500_000_000,
      acquisitionDate: '2023-01-01',
      institutionOrLocation: 'Jakarta Selatan',
      monthlyIncomeYield: 4_500_000,
      updatedAt: '2026-03-01',
    },
  ];

  const dummyLiabilities: Liability[] = [
    {
      id: '1',
      name: 'KPR Apartemen',
      category: 'mortgage',
      currentBalance: 140_000_000,
      originalAmount: 300_000_000,
      interestRateAnnual: 7,
      monthlyPayment: 3_500_000,
      lender: 'Bank Mandiri',
      dueDateDay: 15,
      termMonthsRemaining: 48,
      updatedAt: '2026-03-01',
    },
  ];

  const dummyTransactions: Transaction[] = [
    {
      id: 't1',
      date: '2026-03-01',
      type: 'income',
      amount: 30_000_000,
      category: 'Gaji',
      description: 'Gaji Bulanan',
    },
    {
      id: 't2',
      date: '2026-03-10',
      type: 'expense',
      amount: 12_000_000,
      category: 'Operasional',
      description: 'Pengeluaran Hidup',
    },
  ];

  const sheet = buildComprehensiveBalanceSheet(
    dummyAssets,
    dummyLiabilities,
    dummyTransactions,
    '2026-03'
  );

  assert.equal(sheet.totalAssets, 700_000_000);
  assert.equal(sheet.totalLiabilities, 140_000_000);
  assert.equal(sheet.netWorth, 560_000_000);
  assert.equal(sheet.debtToAssetRatio, 20); // 140 / 700 = 20%
  assert.ok(sheet.emergencyFundMonths > 5); // 100jt / 12jt = 8.33 bulan

  const health = evaluateFinancialHealth(sheet);
  assert.ok(health.score >= 70);
  assert.ok(['Sangat Sehat', 'Sehat'].includes(health.status));
  assert.ok(health.recommendations.length > 0);
});
