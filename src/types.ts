/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BankRate {
  name: string;
  rates: Record<number, number>; // term in months -> saving rate in %
  logo: string;
  annualLoan: number; // reference annual loan interest rate in %
  annualSaving: number; // reference annual saving interest rate in %
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
}

export interface SavingPlan {
  targetAmount: number;
  currentAmount: number;
  monthlyDeposit: number;
  termMonths: number;
  bankName: string;
  interestRate: number;
}

export interface FinancialHealthMetrics {
  income: number;
  expense: number;
  debt: number;
  savings: number;
  cic: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
  suggestedOptions?: Array<{ id: string; label: string; action: string }>;
  isFinancialPlan?: boolean;
  planData?: {
    title: string;
    target: string;
    comparison: Array<{
      option: string;
      initial: string;
      debt: string;
      monthly: string;
      total: string;
    }>;
    recommendation: string;
  };
}
