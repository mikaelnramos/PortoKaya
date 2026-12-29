import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateCashflowByDimension,
  aggregateExpensesByDimension,
  computeDonutPlacements,
  formatMonthLabelID,
  INCOME_CHART_PALETTE,
  shiftMonthKey,
} from './expenseAnalytics.ts';
import type { Transaction } from '../types/wealth.ts';

const SAMPLE_TXS: Transaction[] = [
  {
    id: '1',
    date: '2026-03-05',
    type: 'expense',
    amount: 350000,
    category: 'Makanan & Minuman',
    description: 'Makan siang kantor, kopi',
    sourceAccount: 'BCA',
  },
  {
    id: '2',
    date: '2026-03-10',
    type: 'debt_payment',
    amount: 650000,
    category: 'Cicilan KPR',
    description: 'Autodebet KPR BSD',
    sourceAccount: 'Mandiri',
  },
  {
    id: '3',
    date: '2026-03-15',
    type: 'income',
    amount: 5000000,
    category: 'Gaji',
    description: 'Gaji bulanan',
    sourceAccount: 'BCA',
  },
  {
    id: '4',
    date: '2026-02-12',
    type: 'expense',
    amount: 200000,
    category: 'Transport',
    description: 'Bensin',
    sourceAccount: 'BCA',
  },
];

test('formatMonthLabelID and shiftMonthKey work cleanly across year boundaries', () => {
  assert.equal(formatMonthLabelID('2026-03'), 'Maret 2026');
  assert.equal(formatMonthLabelID('2026-05'), 'Mei 2026');
  assert.equal(shiftMonthKey('2026-01', -1), '2025-12');
  assert.equal(shiftMonthKey('2025-12', 1), '2026-01');
});

test('aggregateExpensesByDimension groups expenses and debt payments by category and ignores income/other months', () => {
  const result = aggregateExpensesByDimension(SAMPLE_TXS, '2026-03', 'category');
  assert.equal(result.totalAmount, 1_000_000);
  assert.equal(result.transactionCount, 2);
  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].label, 'Cicilan KPR');
  assert.equal(Math.round(result.items[0].percentage), 65);
  assert.equal(result.items[1].label, 'Makanan & Minuman');
  assert.equal(Math.round(result.items[1].percentage), 35);
});

test('aggregateExpensesByDimension supports account and merchant dimensions', () => {
  const byAccount = aggregateExpensesByDimension(SAMPLE_TXS, '2026-03', 'account');
  assert.equal(byAccount.items[0].label, 'Mandiri');
  assert.equal(byAccount.items[1].label, 'BCA');

  const byMerchant = aggregateExpensesByDimension(SAMPLE_TXS, '2026-03', 'merchant');
  assert.equal(byMerchant.items[0].label, 'Autodebet KPR BSD');
  assert.equal(byMerchant.items[1].label, 'Makan siang kantor');
});

test('computeDonutPlacements produces accurate clockwise angles starting at 12 o clock', () => {
  const result = aggregateExpensesByDimension(SAMPLE_TXS, '2026-03', 'category');
  const placements = computeDonutPlacements(result.items, 160, 160, 100, 118);
  assert.equal(placements.length, 2);
  assert.equal(Math.round(placements[0].startAngle), -90);
  assert.equal(Math.round(placements[0].endAngle), 144);
  assert.ok(placements[0].labelX > 160, 'First 65% slice midpoint should be on right half');
  assert.ok(placements[1].labelX < 160, 'Second 35% slice midpoint should be on left half');
});

test('aggregateCashflowByDimension supports income mode and ignores expenses', () => {
  const extended: Transaction[] = [
    ...SAMPLE_TXS,
    {
      id: '5',
      date: '2026-03-20',
      type: 'asset_sell',
      amount: 1_000_000,
      category: 'Likuidasi Saham',
      description: 'Jual sebagian BBCA',
      sourceAccount: 'RDN BCA',
    },
  ];
  const income = aggregateCashflowByDimension(extended, '2026-03', 'category', 'income');
  assert.equal(income.totalAmount, 6_000_000);
  assert.equal(income.transactionCount, 2);
  assert.equal(income.items[0].label, 'Gaji');
  assert.equal(income.items[0].color, INCOME_CHART_PALETTE[0]);
  assert.equal(income.items[1].label, 'Likuidasi Saham');
  assert.equal(income.mode, 'income');
});

