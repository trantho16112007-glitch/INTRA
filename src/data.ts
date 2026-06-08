/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BankRate } from './types';

export const BANKS: BankRate[] = [
  {
    name: 'Vietcombank',
    logo: 'VCB',
    annualLoan: 7.2,
    annualSaving: 4.8,
    rates: { 1: 2.8, 3: 3.1, 6: 3.5, 12: 4.8, 24: 5.0 }
  },
  {
    name: 'Agribank',
    logo: 'AGR',
    annualLoan: 7.5,
    annualSaving: 4.9,
    rates: { 1: 3.0, 3: 3.3, 6: 3.8, 12: 4.9, 24: 5.1 }
  },
  {
    name: 'BIDV',
    logo: 'BDV',
    annualLoan: 7.3,
    annualSaving: 4.8,
    rates: { 1: 2.9, 3: 3.2, 6: 3.6, 12: 4.8, 24: 5.0 }
  },
  {
    name: 'Intra',
    logo: 'INT',
    annualLoan: 8.0,
    annualSaving: 5.2,
    rates: { 1: 3.2, 3: 3.5, 6: 4.2, 12: 5.2, 24: 5.4 }
  },
  {
    name: 'VPBank',
    logo: 'VPB',
    annualLoan: 8.5,
    annualSaving: 5.5,
    rates: { 1: 3.4, 3: 3.8, 6: 4.6, 12: 5.5, 24: 5.8 }
  },
  {
    name: 'MB Bank',
    logo: 'MBB',
    annualLoan: 7.9,
    annualSaving: 5.1,
    rates: { 1: 3.1, 3: 3.4, 6: 4.0, 12: 5.1, 24: 5.3 }
  },
  {
    name: 'Sacombank',
    logo: 'STB',
    annualLoan: 8.2,
    annualSaving: 5.4,
    rates: { 1: 3.3, 3: 3.7, 6: 4.4, 12: 5.4, 24: 5.6 }
  },
  {
    name: 'ACB',
    logo: 'ACB',
    annualLoan: 7.4,
    annualSaving: 4.9,
    rates: { 1: 2.9, 3: 3.2, 6: 3.7, 12: 4.9, 24: 5.2 }
  },
  {
    name: 'HDBank',
    logo: 'HDB',
    annualLoan: 8.4,
    annualSaving: 5.6,
    rates: { 1: 3.5, 3: 3.9, 6: 4.7, 12: 5.6, 24: 5.9 }
  },
  {
    name: 'SHB',
    logo: 'SHB',
    annualLoan: 8.1,
    annualSaving: 5.3,
    rates: { 1: 3.2, 3: 3.6, 6: 4.3, 12: 5.3, 24: 5.5 }
  }
];

export const ACCOUNTING_CATEGORIES = {
  income: [
    { id: 'salary', label: 'Lương cố định', icon: 'DollarSign', color: 'bg-emerald-500' },
    { id: 'business', label: 'Kinh doanh / Freelance', icon: 'Briefcase', color: 'bg-teal-500' },
    { id: 'investment', label: 'Đầu tư / Lãi suất', icon: 'TrendingUp', color: 'bg-cyan-500' },
    { id: 'other_income', label: 'Thu nhập khác', icon: 'PlusCircle', color: 'bg-slate-500' }
  ],
  expense: [
    { id: 'food', label: 'Ăn uống / Thực phẩm', icon: 'Utensils', color: 'bg-rose-500' },
    { id: 'housing', label: 'Nhà ở / Điện nước', icon: 'Home', color: 'bg-amber-500' },
    { id: 'transport', label: 'Đi lại / Xe cộ', icon: 'Car', color: 'bg-blue-500' },
    { id: 'shopping', label: 'Mua sắm / Cá nhân', icon: 'ShoppingBag', color: 'bg-purple-500' },
    { id: 'health', label: 'Sức khỏe / Bảo hiểm', icon: 'Activity', color: 'bg-red-500' },
    { id: 'education', label: 'Giáo dục / Phát triển', icon: 'BookOpen', color: 'bg-indigo-500' },
    { id: 'other_expense', label: 'Mục chi khác', icon: 'MinusCircle', color: 'bg-slate-500' }
  ]
};

export const BANK_BRAND_COLORS: Record<string, { bg: string, text: string, border: string }> = {
  VCB: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  AGR: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  BDV: { bg: 'bg-blue-50', text: 'text-blue-800', border: 'border-blue-200' },
  INT: { bg: 'bg-sky-50', text: 'text-sky-600', border: 'border-sky-200' },
  VPB: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  MBB: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300' },
  STB: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
  ACB: { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200' },
  HDB: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
  SHB: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' }
};
