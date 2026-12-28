import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateArithmeticExpression,
  parseIndonesianTransactionText,
  calculate503020Budget,
  getNetWorthLevel,
  getWeeklyStreakDots,
  generateTransactionsCSV,
} from './savvrFeatures.ts';
import type { Transaction } from '../types/wealth.ts';

test('evaluateArithmeticExpression evaluates basic math safely', () => {
  assert.equal(evaluateArithmeticExpression('25000+15000'), 40000);
  assert.equal(evaluateArithmeticExpression('100000 - 25000'), 75000);
  assert.equal(evaluateArithmeticExpression('15000 × 3'), 45000);
  assert.equal(evaluateArithmeticExpression('150000 ÷ 3'), 50000);
  assert.equal(evaluateArithmeticExpression('(20000 + 30000) * 2'), 100000);
  assert.equal(evaluateArithmeticExpression('100 / 0'), null);
  assert.equal(evaluateArithmeticExpression('alert(1)'), null);
  assert.equal(evaluateArithmeticExpression(''), null);
});

test('parseIndonesianTransactionText parses natural Indonesian phrases', () => {
  const lunch = parseIndonesianTransactionText('makan siang 45 ribu');
  assert.equal(lunch.type, 'expense');
  assert.equal(lunch.amount, 45000);
  assert.equal(lunch.category, 'Kebutuhan Pokok & Belanja');

  const salary = parseIndonesianTransactionText('gajian masuk 8,5 juta via BCA');
  assert.equal(salary.type, 'income');
  assert.equal(salary.amount, 8500000);
  assert.equal(salary.category, 'Gaji & Bonus');
  assert.equal(salary.sourceAccount, 'BCA Prioritas');

  const fuel = parseIndonesianTransactionText('bensin 50rb pakai e-wallet');
  assert.equal(fuel.type, 'expense');
  assert.equal(fuel.amount, 50000);
  assert.equal(fuel.category, 'Transport & Bensin');
  assert.equal(fuel.sourceAccount, 'E-Wallet');

  const electric = parseIndonesianTransactionText('bayar listrik 312.000');
  assert.equal(electric.type, 'expense');
  assert.equal(electric.amount, 312000);
  assert.equal(electric.category, 'Utilitas & Listrik');

  const gold = parseIndonesianTransactionText('beli emas 1,2 juta');
  assert.equal(gold.type, 'asset_buy');
  assert.equal(gold.amount, 1200000);
  assert.equal(gold.category, 'Emas Batangan Antam');

  const coffee = parseIndonesianTransactionText('kopi 28k');
  assert.equal(coffee.type, 'expense');
  assert.equal(coffee.amount, 28000);
});

test('calculate503020Budget computes cycle and safe-to-spend per day', () => {
  // Income 10jt, payday 25th, today March 15, 2026 -> 10 days until March 25
  const result = calculate503020Budget(10_000_000, 25, new Date(2026, 2, 15), 2_000_000);
  assert.equal(result.needsBudget, 5_000_000);
  assert.equal(result.wantsBudget, 3_000_000);
  assert.equal(result.savingsBudget, 2_000_000);
  assert.equal(result.spendableBudget, 8_000_000);
  assert.equal(result.remainingSpendable, 6_000_000);
  assert.equal(result.daysUntilNextPayday, 10);
  assert.equal(result.safeToSpendPerDay, 600_000);
  assert.equal(result.cycleStartDate, '2026-02-25');
  assert.equal(result.nextPaydayDate, '2026-03-25');
  assert.equal(result.isOverBudget, false);
});

test('calculate503020Budget clamps negative safe-to-spend when over budget', () => {
  const result = calculate503020Budget(5_000_000, 25, new Date(2026, 2, 20), 4_500_000);
  assert.equal(result.isOverBudget, true);
  assert.equal(result.safeToSpendPerDay, 0);
});

test('getNetWorthLevel maps net worth to 10 SAVVR levels accurately', () => {
  const lv1 = getNetWorthLevel(0);
  assert.equal(lv1.current.level, 1);
  assert.equal(lv1.current.title, 'Pemula');
  assert.equal(lv1.next?.level, 2);
  assert.equal(lv1.remainingToNext, 1_000_000);

  const lv7 = getNetWorthLevel(300_000_000);
  assert.equal(lv7.current.level, 7);
  assert.equal(lv7.current.title, 'Master');
  assert.equal(lv7.next?.level, 8);
  assert.equal(lv7.progressPercent, 50);
  assert.equal(lv7.remainingToNext, 200_000_000);

  const lv10 = getNetWorthLevel(15_000_000_000);
  assert.equal(lv10.current.level, 10);
  assert.equal(lv10.current.title, 'Miliarder');
  assert.equal(lv10.next, null);
  assert.equal(lv10.progressPercent, 100);
});

test('getWeeklyStreakDots builds Mon-Sun indicators correctly', () => {
  // 2026-03-18 is Wednesday
  const txs: Transaction[] = [
    { id: '1', date: '2026-03-16', type: 'expense', amount: 10000, category: 'Makan', description: 'A' },
    { id: '2', date: '2026-03-18', type: 'expense', amount: 20000, category: 'Makan', description: 'B' },
  ];
  const dots = getWeeklyStreakDots(txs, new Date(2026, 2, 18));
  assert.equal(dots.length, 7);
  assert.equal(dots[0].dateKey, '2026-03-16');
  assert.equal(dots[0].logged, true);
  assert.equal(dots[1].logged, false);
  assert.equal(dots[2].isToday, true);
  assert.equal(dots[2].logged, true);
  assert.equal(dots[3].isFuture, true);
  assert.equal(dots[6].fullLabel, 'Minggu');
});

test('generateTransactionsCSV properly escapes fields and adds UTF-8 BOM', () => {
  const txs: Transaction[] = [
    {
      id: 'tx-1',
      date: '2026-03-18',
      type: 'expense',
      amount: 45000,
      category: 'Makan, Minum',
      description: 'Kopi "Susu"',
      sourceAccount: 'E-Wallet',
    },
  ];
  const csv = generateTransactionsCSV(txs);
  assert.ok(csv.startsWith('\uFEFFTanggal,Jenis,Kategori'));
  assert.ok(csv.includes('"Makan, Minum"'));
  assert.ok(csv.includes('"Kopi ""Susu"""'));
  assert.ok(csv.includes('45000'));
});
