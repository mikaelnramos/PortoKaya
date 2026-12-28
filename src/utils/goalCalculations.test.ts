import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateGoalProgress,
  calculateMonthsRemaining,
  getGoalCategoryLabel,
} from './goalCalculations';
import { FinancialGoal, Asset, Liability } from '../types/wealth';

test('getGoalCategoryLabel returns friendly Indonesian labels', () => {
  assert.equal(getGoalCategoryLabel('savings'), 'Target Tabungan');
  assert.equal(getGoalCategoryLabel('debt_payoff'), 'Pelunasan Hutang');
  assert.equal(getGoalCategoryLabel('investment'), 'Target Investasi');
});

test('calculateMonthsRemaining calculates remaining months accurately', () => {
  const refDate = new Date('2026-03-01T00:00:00Z');
  assert.equal(calculateMonthsRemaining('2026-09-01', refDate), 6);
  assert.equal(calculateMonthsRemaining('2027-03-01', refDate), 12);
  assert.equal(calculateMonthsRemaining('2026-02-01', refDate), -1);
});

test('calculateGoalProgress calculates percentage, remaining and monthly savings requirement', () => {
  const refDate = new Date('2026-03-01T00:00:00Z');
  const goal: FinancialGoal = {
    id: 'g1',
    title: 'Dana Darurat 12 Bulan',
    category: 'savings',
    targetAmount: 200_000_000,
    currentAmount: 80_000_000,
    deadlineDate: '2027-03-01', // 12 bulan dari Mar 2026
    createdAt: '2026-01-01',
  };

  const progress = calculateGoalProgress(goal, [], [], refDate);
  assert.equal(progress.effectiveCurrentAmount, 80_000_000);
  assert.equal(progress.remainingAmount, 120_000_000);
  assert.equal(progress.progressPercent, 40); // 80 / 200 = 40%
  assert.equal(progress.isAchieved, false);
  assert.equal(progress.monthsRemaining, 12);
  assert.equal(progress.requiredMonthlySavings, 10_000_000); // 120jt / 12 bln = 10jt/bln
});

test('calculateGoalProgress syncs with linked asset and linked liability', () => {
  const refDate = new Date('2026-03-01T00:00:00Z');
  const dummyAsset: Asset = {
    id: 'asset-darurat',
    name: 'Dana Darurat Mandiri',
    category: 'cash_equivalents',
    type: 'financial',
    currentValue: 120_000_000,
    acquisitionCost: 120_000_000,
    acquisitionDate: '2024-01-01',
    institutionOrLocation: 'Bank Mandiri',
    updatedAt: '2026-03-01',
  };

  const assetGoal: FinancialGoal = {
    id: 'g2',
    title: 'Dana Siaga Mandiri',
    category: 'savings',
    targetAmount: 150_000_000,
    currentAmount: 0,
    linkedAssetId: 'asset-darurat',
    deadlineDate: '2026-09-01',
    createdAt: '2026-01-01',
  };

  const assetProgress = calculateGoalProgress(assetGoal, [dummyAsset], [], refDate);
  assert.equal(assetProgress.effectiveCurrentAmount, 120_000_000);
  assert.equal(assetProgress.progressPercent, 80); // 120 / 150 = 80%

  // Test debt payoff goal linked to liability
  const dummyLiability: Liability = {
    id: 'liab-kpr',
    name: 'KPR Rumah BSD',
    category: 'mortgage',
    originalAmount: 1_000_000_000,
    currentBalance: 400_000_000, // Berarti 600jt sudah terbayar
    interestRateAnnual: 7.5,
    monthlyPayment: 8_000_000,
    lender: 'BCA',
    dueDateDay: 10,
    termMonthsRemaining: 48,
    updatedAt: '2026-03-01',
  };

  const debtGoal: FinancialGoal = {
    id: 'g3',
    title: 'Pelunasan KPR BSD',
    category: 'debt_payoff',
    targetAmount: 1_000_000_000,
    currentAmount: 0,
    linkedLiabilityId: 'liab-kpr',
    deadlineDate: '2028-03-01',
    createdAt: '2026-01-01',
  };

  const debtProgress = calculateGoalProgress(debtGoal, [], [dummyLiability], refDate);
  assert.equal(debtProgress.effectiveCurrentAmount, 600_000_000);
  assert.equal(debtProgress.progressPercent, 60); // 600jt / 1000jt = 60%
});
