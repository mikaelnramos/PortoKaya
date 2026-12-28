import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDailyCashflowCalendar,
  calculateBudgetProgress,
  calculateUserStreak,
} from './calendarBudgetCalculations';
import { Transaction, MonthlyBudget } from '../types/wealth';

test('calculateDailyCashflowCalendar calculates daily net and totals correctly', () => {
  const dummyTxs: Transaction[] = [
    {
      id: '1',
      date: '2026-03-01',
      type: 'income',
      amount: 40_000_000,
      category: 'Gaji',
      description: 'Gaji Bulanan',
    },
    {
      id: '2',
      date: '2026-03-01',
      type: 'expense',
      amount: 5_000_000,
      category: 'Belanja',
      description: 'Belanja bulanan',
    },
    {
      id: '3',
      date: '2026-03-05',
      type: 'expense',
      amount: 2_000_000,
      category: 'Bensin',
      description: 'Bahan bakar',
    },
  ];

  const res = calculateDailyCashflowCalendar(dummyTxs, '2026-03');
  assert.equal(res.days.length, 31); // Maret has 31 days

  const day1 = res.days.find((d) => d.date === '2026-03-01');
  assert.ok(day1);
  assert.equal(day1.income, 40_000_000);
  assert.equal(day1.expense, 5_000_000);
  assert.equal(day1.net, 35_000_000);
  assert.equal(day1.transactionCount, 2);
  assert.equal(day1.isNoSpendDay, false);

  const day2 = res.days.find((d) => d.date === '2026-03-02');
  assert.ok(day2);
  assert.equal(day2.net, 0);
  assert.equal(day2.isNoSpendDay, true);

  assert.equal(res.totalMonthIncome, 40_000_000);
  assert.equal(res.totalMonthExpense, 7_000_000);
  assert.equal(res.totalMonthNet, 33_000_000);
  assert.equal(res.surplusDaysCount, 1);
  assert.equal(res.deficitDaysCount, 1);
});

test('calculateBudgetProgress tracks envelope allocation vs spent', () => {
  const dummyBudgets: MonthlyBudget[] = [
    {
      id: 'b1',
      monthKey: '2026-03',
      category: 'Kebutuhan Pokok',
      allocatedAmount: 10_000_000,
    },
    {
      id: 'b2',
      monthKey: '2026-03',
      category: 'Transport',
      allocatedAmount: 3_000_000,
    },
  ];

  const dummyTxs: Transaction[] = [
    {
      id: 't1',
      date: '2026-03-04',
      type: 'expense',
      amount: 6_000_000,
      category: 'Kebutuhan Pokok & Belanja',
      description: 'Supermarket',
    },
    {
      id: 't2',
      date: '2026-03-08',
      type: 'expense',
      amount: 3_500_000,
      category: 'Transport',
      description: 'Bensin & Servis',
    },
  ];

  const progress = calculateBudgetProgress(dummyBudgets, dummyTxs, '2026-03');
  assert.equal(progress.totalAllocated, 13_000_000);
  assert.equal(progress.totalSpent, 9_500_000);
  assert.equal(progress.totalRemaining, 3_500_000);

  const b1Item = progress.items.find((i) => i.budget.id === 'b1');
  assert.ok(b1Item);
  assert.equal(b1Item.spentAmount, 6_000_000);
  assert.equal(b1Item.remainingAmount, 4_000_000);
  assert.equal(b1Item.percentUsed, 60);
  assert.equal(b1Item.status, 'safe');

  const b2Item = progress.items.find((i) => i.budget.id === 'b2');
  assert.ok(b2Item);
  assert.equal(b2Item.spentAmount, 3_500_000);
  assert.equal(b2Item.isOverBudget, true);
  assert.equal(b2Item.status, 'danger');
});

test('calculateUserStreak calculates streak and logged status', () => {
  const dummyTxs: Transaction[] = [
    {
      id: 't1',
      date: '2026-03-03',
      type: 'expense',
      amount: 50_000,
      category: 'Makan',
      description: 'Makan',
    },
    {
      id: 't2',
      date: '2026-03-02',
      type: 'expense',
      amount: 30_000,
      category: 'Makan',
      description: 'Kopi',
    },
    {
      id: 't3',
      date: '2026-03-01',
      type: 'income',
      amount: 1_000_000,
      category: 'Gaji',
      description: 'Gaji',
    },
  ];

  const streak = calculateUserStreak(dummyTxs, '2026-03-03');
  assert.equal(streak.hasLoggedToday, true);
  assert.equal(streak.currentStreak, 3);
});
